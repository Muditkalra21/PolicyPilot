from pydantic import BaseModel, Field, field_validator
from typing import Optional, List, Literal

# ─────────────────────────────────────────────────────────────────
# Request Models
# ─────────────────────────────────────────────────────────────────

ALLOWED_POLICY_TYPES = {"health", "motor", "life", "travel", "home", "other"}
ALLOWED_LANGUAGES    = {
    "english", "hindi", "tamil", "telugu", "marathi",
    "bengali", "gujarati", "kannada", "malayalam", "odia",
    "punjabi", "urdu",
}


class FileIngestMetadata(BaseModel):
    """Metadata to attach to an uploaded policy PDF"""
    policy_name: str = Field(..., min_length=1, max_length=200)
    insurer: str     = Field(..., min_length=1, max_length=200)
    policy_type: str = Field("health", max_length=50)
    policy_number: Optional[str] = Field("", max_length=100)
    sum_insured: Optional[str]   = Field("", max_length=100)
    premium: Optional[str]       = Field("", max_length=100)
    holder_name: Optional[str]   = Field("", max_length=200)
    tags_string: Optional[str]   = Field("", max_length=500)  # Comma separated list of tags

    @field_validator("policy_type")
    @classmethod
    def validate_policy_type(cls, v: str) -> str:
        v = v.strip().lower()
        if v not in ALLOWED_POLICY_TYPES:
            raise ValueError(f"policy_type must be one of: {', '.join(sorted(ALLOWED_POLICY_TYPES))}")
        return v


class QueryRequest(BaseModel):
    """Schema for general chat query"""
    query: str = Field(..., min_length=1, max_length=4000, description="The user's question")
    policy_name: Optional[str] = Field(None, max_length=200, description="Optional specific policy to search")
    language: str = Field("english", max_length=50, description="Response language e.g. 'hindi', 'tamil'")
    include_images: bool = True
    max_tokens: int = Field(1024, ge=64, le=4096)

    @field_validator("language")
    @classmethod
    def validate_language(cls, v: str) -> str:
        v = v.strip().lower()
        if v not in ALLOWED_LANGUAGES:
            return "english"  # Graceful fallback rather than hard error
        return v

    @field_validator("query")
    @classmethod
    def strip_query(cls, v: str) -> str:
        return v.strip()


class ComparePoliciesRequest(BaseModel):
    """Schema for comparing two policies side-by-side"""
    policy_name_a: str = Field(..., min_length=1, max_length=200)
    policy_name_b: str = Field(..., min_length=1, max_length=200)
    query: str         = Field(..., min_length=1, max_length=4000)
    language: str      = Field("english", max_length=50)

    @field_validator("language")
    @classmethod
    def validate_language(cls, v: str) -> str:
        return v.strip().lower() if v.strip().lower() in ALLOWED_LANGUAGES else "english"


class ChecklistRequest(BaseModel):
    """Schema for generating a claim checklist"""
    query: str               = Field(..., min_length=1, max_length=4000)
    policy_name: Optional[str] = Field(None, max_length=200)
    language: str            = Field("english", max_length=50)

    @field_validator("language")
    @classmethod
    def validate_language(cls, v: str) -> str:
        return v.strip().lower() if v.strip().lower() in ALLOWED_LANGUAGES else "english"


class ExclusionRequest(BaseModel):
    """Schema for retrieving all exclusions"""
    query: str               = Field("What is not covered in my policy?", min_length=1, max_length=4000)
    policy_name: Optional[str] = Field(None, max_length=200)
    language: str            = Field("english", max_length=50)

    @field_validator("language")
    @classmethod
    def validate_language(cls, v: str) -> str:
        return v.strip().lower() if v.strip().lower() in ALLOWED_LANGUAGES else "english"


class IsExcludedRequest(BaseModel):
    """Schema for a quick yes/no exclusion lookup"""
    item: str                  = Field(..., min_length=1, max_length=500)
    policy_name: Optional[str] = Field(None, max_length=200)
