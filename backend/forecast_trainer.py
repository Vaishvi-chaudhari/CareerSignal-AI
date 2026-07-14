import os
import sys
import pandas as pd
import logging
from datetime import datetime, timedelta
from sqlalchemy import func, desc
from sqlalchemy.orm import Session

# Add backend to import path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from database import SessionLocal
import models

# Suppress verbose logging from Prophet and CmdStanPy
logging.getLogger('prophet').setLevel(logging.ERROR)
logging.getLogger('cmdstanpy').setLevel(logging.ERROR)

def run_forecasting():
    db = SessionLocal()
    try:
        print("Starting demand forecasting pipeline...")
        
        # Check if Prophet can be initialized (fails if Stan backend is not ready)
        use_fallback = False
        try:
            from prophet import Prophet
            m = Prophet()
            print("Successfully initialized Facebook Prophet. Using Prophet for forecasting.")
        except Exception as e:
            print(f"Prophet initialization failed: {e}")
            print("Falling back to Scikit-Learn LinearRegression for timeseries forecasting.")
            use_fallback = True
            
        # 1. Get the top 15 skills by frequency
        top_skills = db.query(
            models.Skill.id,
            models.Skill.skill_name,
            func.sum(models.JobSkill.count).label("total_count")
        ).join(models.JobSkill).group_by(models.Skill.id, models.Skill.skill_name).order_by(desc("total_count")).limit(15).all()
        
        print(f"Identified {len(top_skills)} top skills for forecasting.")
        
        # 2. For each skill, pull its weekly timeseries and predict demand
        for skill_id, skill_name, total in top_skills:
            print(f"Generating forecast for '{skill_name}'...")
            
            weekly_data = db.query(
                func.date_trunc('week', models.Job.posted_date).label('ds'),
                func.sum(models.JobSkill.count).label('y')
            ).join(
                models.JobSkill, models.JobSkill.job_id == models.Job.id
            ).filter(
                models.JobSkill.skill_id == skill_id
            ).group_by('ds').order_by('ds').all()
            
            if len(weekly_data) < 5:
                print(f"Skipping '{skill_name}' (insufficient data: {len(weekly_data)} weeks)")
                continue
                
            # Convert to DataFrame
            df = pd.DataFrame(weekly_data, columns=['ds', 'y'])
            df['ds'] = pd.to_datetime(df['ds']).dt.tz_localize(None)
            
            predicted_avg = 0.0
            historical_avg = df.tail(4)['y'].mean() if len(df) >= 4 else df['y'].mean()
            future_date = df['ds'].iloc[-1] + timedelta(weeks=4)
            
            if not use_fallback:
                try:
                    from prophet import Prophet
                    # Train Prophet
                    m = Prophet(
                        yearly_seasonality=True,
                        weekly_seasonality=False,
                        daily_seasonality=False,
                        growth='linear'
                    )
                    m.fit(df)
                    
                    # Project 4 weeks ahead
                    future = m.make_future_dataframe(periods=4, freq='W')
                    forecast = m.predict(future)
                    
                    future_rows = forecast.tail(4)
                    predicted_avg = future_rows['yhat'].mean()
                    future_date = future_rows['ds'].iloc[-1]
                except Exception as ex:
                    print(f"Prophet fit failed for '{skill_name}': {ex}. Using fallback.")
                    use_fallback = True
                    
            if use_fallback:
                # Use Scikit-Learn LinearRegression as fallback
                from sklearn.linear_model import LinearRegression
                import numpy as np
                
                # Treat week indices as features
                X = np.arange(len(df)).reshape(-1, 1)
                y = df['y'].values
                
                reg = LinearRegression()
                reg.fit(X, y)
                
                # Predict next 4 weeks
                future_X = np.arange(len(df), len(df) + 4).reshape(-1, 1)
                preds = reg.predict(future_X)
                preds = np.clip(preds, 0, None) # Don't allow negative predictions
                predicted_avg = preds.mean()
                future_date = df['ds'].iloc[-1] + timedelta(weeks=4)
            
            # Calculate growth rate percentage
            if historical_avg > 0:
                growth_pct = ((predicted_avg - historical_avg) / historical_avg) * 100
            else:
                growth_pct = 0.0
                
            growth_pct = max(-100.0, min(1000.0, growth_pct))
            trend_label = "Rising" if growth_pct > 3.0 else ("Declining" if growth_pct < -3.0 else "Stable")
            
            # Save or update forecast record
            db.query(models.Forecast).filter(models.Forecast.skill_id == skill_id).delete()
            
            db_forecast = models.Forecast(
                skill_id=skill_id,
                forecast_date=future_date,
                predicted_count=int(max(0, predicted_avg)),
                trend_label=trend_label,
                growth_rate=round(growth_pct, 1)
            )
            db.add(db_forecast)
            db.commit()
            
        print("Demand forecasting pipeline completed successfully!")
    except Exception as e:
        print(f"Error during forecasting: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    run_forecasting()
