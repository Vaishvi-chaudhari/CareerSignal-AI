import spacy
from spacy.matcher import PhraseMatcher
from database import SessionLocal
import models

# We use the small english model
# Ensure it is downloaded: python -m spacy download en_core_web_sm
try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    print("Downloading spaCy model 'en_core_web_sm'...")
    from spacy.cli import download
    download("en_core_web_sm")
    nlp = spacy.load("en_core_web_sm")

matcher = PhraseMatcher(nlp.vocab, attr="LOWER")
skill_map = {} # normalized_name -> DB skill_id

def initialize_matcher():
    global skill_map
    db = SessionLocal()
    try:
        skills = db.query(models.Skill).all()
        patterns = []
        for skill in skills:
            # We add both the exact name and normalized name as patterns
            skill_map[skill.normalized_name] = skill.id
            patterns.append(nlp.make_doc(skill.skill_name))
            if skill.skill_name.lower() != skill.normalized_name:
                patterns.append(nlp.make_doc(skill.normalized_name))
                
        matcher.add("SKILLS", patterns)
        print(f"Initialized PhraseMatcher with {len(skills)} skills.")
    except Exception as e:
        print(f"Error initializing matcher: {e}")
    finally:
        db.close()

def extract_skills_from_text(text: str):
    """
    Takes a block of text (e.g. from a resume PDF) and returns a set of skill IDs found.
    """
    doc = nlp(text)
    matches = matcher(doc)
    
    extracted_skill_ids = set()
    for match_id, start, end in matches:
        span = doc[start:end]
        normalized = span.text.lower().strip()
        if normalized in skill_map:
            extracted_skill_ids.add(skill_map[normalized])
            
    return list(extracted_skill_ids)

# Try to initialize matcher on module load if DB is ready
try:
    initialize_matcher()
except:
    pass
