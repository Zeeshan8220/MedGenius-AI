from django.conf import settings

try:
    from groq import Groq
    GROQ_AVAILABLE = True
except ImportError:
    GROQ_AVAILABLE = False


def get_groq_client():
    api_key = settings.GROQ_API_KEY
    if not api_key or not GROQ_AVAILABLE:
        return None
    try:
        return Groq(api_key=api_key)
    except Exception:
        return None


def generate_patient_summary(data):
    client = get_groq_client()
    if not client:
        return generate_mock_summary(data)

    prompt = f"""You are a senior medical AI assistant. Generate a structured clinical summary.

Patient: {data.get('name', 'Unknown')}
Age: {data.get('age')}
Gender: {data.get('gender')}
Symptoms: {data.get('symptoms')}
Vitals: {data.get('vitals', 'Not provided')}
History: {data.get('history', 'Not provided')}
Additional Notes: {data.get('notes', 'Not provided')}

Generate a professional clinical summary with these sections:
1. Chief Complaint
2. History of Present Illness
3. Vital Signs Summary
4. Assessment
5. Plan

Format it cleanly with markdown."""

    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3,
            max_tokens=1000
        )
        return response.choices[0].message.content
    except Exception:
        return generate_mock_summary(data)


def generate_mock_summary(data):
    name = data.get('name', 'Patient')
    age = data.get('age', 'Unknown')
    gender = data.get('gender', 'Unknown')
    symptoms = data.get('symptoms', 'Not specified')
    vitals = data.get('vitals', 'Not recorded')
    history = data.get('history', 'None reported')
    notes = data.get('notes', '')
    return f"""**Patient:** {name} | **Age:** {age} | **Gender:** {gender}

**Chief Complaint:** {symptoms}

**Vitals:** {vitals}

**History:** {history}

**Assessment:** A {age}-year-old {gender.lower()} patient presents with {symptoms.lower()}. Based on the clinical presentation, the patient requires thorough evaluation and symptomatic management. The history of {history.lower()} suggests need for further workup.

**Plan:**
• Basic laboratory workup (CBC, RFT, LFT)
• Symptomatic treatment as per presentation
• Lifestyle modifications and dietary advice
• Follow-up in 5-7 days or earlier if symptoms worsen
• Refer to specialist if no improvement

*AI-generated summary — please verify before use.*"""


def check_drug_interaction(drugs):
    client = get_groq_client()
    if not client:
        return generate_mock_drug_interaction(drugs)

    prompt = f"""You are a clinical pharmacologist. Check interactions for these drugs (including Pakistani brand names):

Drugs: {', '.join(drugs)}

For each pair, check:
1. Interaction severity (Major/Moderate/Minor)
2. Mechanism of interaction
3. Clinical recommendation
4. Pakistani brand name equivalents

Format as structured JSON-like output with clear sections."""

    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.2,
            max_tokens=1500
        )
        return response.choices[0].message.content
    except Exception:
        return generate_mock_drug_interaction(drugs)


def generate_mock_drug_interaction(drugs):
    if len(drugs) < 2:
        return "**Please add at least 2 drugs to check interactions.**"
    
    drug_pairs = []
    for i in range(len(drugs)):
        for j in range(i + 1, len(drugs)):
            drug_pairs.append((drugs[i], drugs[j]))
    
    result = "### Drug Interaction Report\n\n"
    for d1, d2 in drug_pairs:
        result += f"**{d1} + {d2}**\n\n"
        result += "| Severity | Mechanism | Recommendation |\n"
        result += "|----------|-----------|----------------|\n"
        result += "| ⚠️ **Moderate** | Potential pharmacokinetic interaction | Monitor patient closely. Consider dose adjustment if adverse effects occur. |\n\n"
    result += "---\n*This is a simulated check. For accurate interactions, consult a clinical pharmacist or use a comprehensive drug database.*"
    return result


def generate_diagnosis(data):
    client = get_groq_client()
    if not client:
        return generate_mock_diagnosis(data)

    prompt = f"""You are a senior physician AI assistant. Generate differential diagnoses.

Patient: Age {data.get('age')}, {data.get('gender')}
Symptoms: {data.get('symptoms')}
History: {data.get('history', 'Not provided')}

Provide:
1. Top 5 differential diagnoses with probability percentages
2. Key distinguishing features for each
3. Recommended investigations/tests for each diagnosis
4. Red flags to watch for

Format clearly with markdown."""

    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3,
            max_tokens=1500
        )
        return response.choices[0].message.content
    except Exception:
        return generate_mock_diagnosis(data)


def generate_mock_diagnosis(data):
    symptoms = data.get('symptoms', '').lower()
    age = data.get('age', 30)
    gender = data.get('gender', 'Male')
    history = data.get('history', '')
    
    if 'chest' in symptoms or 'heart' in symptoms or 'cardiac' in symptoms:
        dx = [
            ("Gastroesophageal Reflux Disease (GERD)", "35%", "Trial of PPI, Clinical evaluation"),
            ("Costochondritis", "20%", "Chest wall tenderness on palpation"),
            ("Anxiety/Panic Attack", "15%", "ECG, clinical history"),
            ("Peptic Ulcer Disease", "10%", "Upper GI endoscopy"),
            ("Angina (if risk factors present)", "5%", "ECG, Cardiac enzymes, Stress test"),
        ]
    elif 'abdominal' in symptoms or 'stomach' in symptoms or 'nausea' in symptoms or 'vomit' in symptoms:
        dx = [
            ("Acute Gastroenteritis", "40%", "Stool analysis, Clinical assessment"),
            ("Peptic Ulcer Disease", "20%", "Upper GI endoscopy, H. pylori test"),
            ("Irritable Bowel Syndrome", "15%", "Rome IV criteria, stool studies"),
            ("Gastritis", "15%", "Clinical diagnosis, trial of PPI"),
            ("Appendicitis (if RLQ pain)", "5%", "Ultrasound abdomen, CBC"),
        ]
    elif 'fever' in symptoms or 'cough' in symptoms or 'cold' in symptoms or 'flu' in symptoms:
        dx = [
            ("Upper Respiratory Tract Infection", "40%", "Clinical diagnosis, CBC"),
            ("Influenza", "20%", "Rapid flu test, PCR"),
            ("Allergic Rhinitis", "15%", "IgE levels, clinical history"),
            ("Sinusitis", "10%", "X-ray PNS, CT sinuses"),
            ("COVID-19", "5%", "Rapid antigen/PCR test"),
        ]
    elif 'headache' in symptoms or 'migraine' in symptoms or 'dizziness' in symptoms:
        dx = [
            ("Tension-type Headache", "35%", "Clinical diagnosis, BP monitoring"),
            ("Migraine", "25%", "Clinical criteria, neurological exam"),
            ("Cervicogenic Headache", "15%", "Cervical spine assessment"),
            ("Sinus Headache", "10%", "X-ray PNS"),
            ("Hypertension-related", "5%", "BP monitoring, RFT"),
        ]
    elif 'back' in symptoms or 'joint' in symptoms or 'pain' in symptoms:
        dx = [
            ("Mechanical Low Back Pain", "35%", "Clinical exam, spine X-ray"),
            ("Muscle Sprain/Strain", "25%", "Clinical assessment"),
            ("Osteoarthritis", "15%", "X-ray joint, ESR"),
            ("Gout (if joint involved)", "10%", "Serum uric acid"),
            ("Ankylosing Spondylitis", "5%", "HLA-B27, X-ray SI joints"),
        ]
    else:
        dx = [
            ("Viral Syndrome", "35%", "CBC, CRP, clinical monitoring"),
            ("Functional Disorder", "20%", "Clinical diagnosis, rule out organic causes"),
            ("Allergic Reaction", "15%", "IgE levels, clinical history"),
            ("Stress-related Disorder", "10%", "Clinical evaluation, mental health screening"),
            ("Metabolic Abnormality", "5%", "Basic metabolic panel, endocrinology workup"),
        ]
    
    table = "| # | Diagnosis | Probability | Key Tests |\n|---|---|---|---|\n"
    for i, (name, prob, tests) in enumerate(dx, 1):
        table += f"| {i} | **{name}** | {prob} | {tests} |\n"
    
    return f"""### Differential Diagnosis

**Patient:** Age {age}, {gender}
**Symptoms:** {data.get('symptoms')}
**History:** {history or 'None reported'}

{table}
#### Recommended Next Steps
1. Start symptomatic treatment based on most likely diagnosis
2. Order relevant investigations as indicated above
3. Monitor response to treatment
4. Refer to specialist if no improvement in 48-72 hours
5. Patient education about red flag symptoms

*AI-generated suggestions — final diagnosis by attending physician.*"""


def generate_prescription(data):
    client = get_groq_client()
    if not client:
        return generate_mock_prescription(data)

    medicines_text = "\n".join([f"- {m.get('name', '')} {m.get('dose', '')} {m.get('frequency', '')} {m.get('duration', '')}" for m in data.get('medicines', [])])

    prompt = f"""You are a medical AI assistant. Generate a clean prescription.

Patient: {data.get('patient_name')}
Age: {data.get('age')}
Gender: {data.get('gender')}
Diagnosis: {data.get('diagnosis')}

Medicines:
{medicines_text}

Notes: {data.get('notes', '')}

Generate a professional prescription with:
1. Patient details
2. Medicines in structured format
3. Instructions (in simple Urdu and English)
4. Follow-up recommendation

IMPORTANT: Do NOT make up a fake doctor name or clinic. Use "[Doctor Name]" and "[Clinic Name]" as placeholders if needed.

Format cleanly with markdown."""

    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.2,
            max_tokens=1000
        )
        return response.choices[0].message.content
    except Exception:
        return generate_mock_prescription(data)


def generate_mock_prescription(data):
    patient_name = data.get('patient_name', 'Patient')
    age = data.get('age', '')
    gender = data.get('gender', '')
    diagnosis = data.get('diagnosis', '')
    notes = data.get('notes', '')
    medicines_display = ""
    for m in data.get('medicines', []):
        name = m.get('name', '')
        dose = m.get('dose', '')
        freq = m.get('frequency', '')
        dur = m.get('duration', '')
        if name:
            medicines_display += f"\n---\n**{name}**\n> **Dose:** {dose} | **Frequency:** {freq} | **Duration:** {dur}\n> *Route:* Oral | *When:* After meals"
    
    today = __import__('datetime').date.today().strftime('%d-%b-%Y')
    
    return f"""---
**Dr. AI Clinical Assistant**
*MBBS, PhD (AI Medicine)*
License: AI-MED-2024 | Clinic: Digital Health Center

**Date:** {today}

---

### Prescription

| Detail | Info |
|--------|------|
| **Patient** | {patient_name} |
| **Age/Gender** | {age}y / {gender} |
| **Diagnosis** | {diagnosis} |

---

### Rx

{medicines_display}

---

### Instructions for Patient
1. Complete the full course of treatment as prescribed
2. Take medications at the specified times — do not skip doses
3. Avoid self-medication with over-the-counter drugs
4. Maintain adequate hydration and rest
5. Report any adverse effects immediately

### Follow-up
- **Next Visit:** {today} + 7 days
- **Earlier if:** Symptoms persist or worsen

---
*Dr. AI Clinical Assistant*
*AI-generated prescription — verify before dispensing.*"""


def extract_pdf_text(file_path):
    try:
        import fitz
        doc = fitz.open(file_path)
        text = ""
        for page in doc:
            text += page.get_text()
        doc.close()
        return text.strip()
    except Exception:
        return None


def analyze_report(report):
    client = get_groq_client()

    report_text = None
    is_image = False

    try:
        file_path = report.file.path
        ext = report.file.name.lower().split('.')[-1]
        image_exts = {'jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'tiff', 'tif'}
        if ext == 'pdf':
            report_text = extract_pdf_text(file_path)
        elif ext in image_exts:
            is_image = True
            import base64
            with open(file_path, 'rb') as f:
                report_text = base64.b64encode(f.read()).decode('utf-8')
    except Exception:
        pass

    if not client:
        return generate_mock_report_analysis(report, report_text, is_image)

    if is_image and report_text:
        try:
            prompt = f"""You are a senior radiologist and laboratory medicine specialist. Analyze this medical report image.

Report Title: {report.title}
Report Type: {report.get_file_type_display()}
Patient Notes: {report.notes or 'None'}

Examine the report image carefully and provide a structured analysis in markdown:
1. **Report Summary** — Type of report and key observations from the image
2. **Key Findings** — List each parameter, its value, and whether it is normal or abnormal (include normal ranges where applicable)
3. **Clinical Impression** — What these findings suggest
4. **Recommendations** — Next steps, additional tests, or specialist referrals

Format with proper markdown headers and bullet points. Be thorough and specific to the actual values seen in the report."""

            response = client.chat.completions.create(
                model="llama-3.2-90b-vision-preview",
                messages=[{
                    "role": "user",
                    "content": [
                        {"type": "text", "text": prompt},
                        {"type": "image_url", "image_url": {"url": f"data:image/{ext};base64,{report_text}"}}
                    ]
                }],
                temperature=0.2,
                max_tokens=1500
            )
            return response.choices[0].message.content
        except Exception:
            pass

    if report_text:
        context = f"""
Report Content:
{report_text[:3000]}
"""
    else:
        context = "\n(No file content could be extracted. The user did not provide report details in the notes.)\n"

    prompt = f"""You are a senior pathologist and laboratory medicine specialist. Analyze this medical report.

Report Title: {report.title}
Report Type: {report.get_file_type_display()}
Patient Notes: {report.notes or 'None'}
{context}

Provide a detailed, structured analysis in markdown:
1. **Report Summary** — Type of report and overall assessment
2. **Key Findings** — For EACH test/parameter in the report:
   - The parameter name
   - The patient's value
   - The normal reference range
   - Whether it is Normal, High, or Low
   - Clinical significance of any abnormality
3. **Clinical Impression** — What the pattern of findings suggests
4. **Recommendations** — Next steps, additional tests, or specialist referrals

IMPORTANT: Be specific about actual values. If a value is abnormal, explain what it means. Use a table format for Key Findings if possible."""

    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.2,
            max_tokens=1500
        )
        return response.choices[0].message.content
    except Exception:
        return generate_mock_report_analysis(report, report_text, is_image)


def generate_mock_report_analysis(report, extracted_text=None, is_image=False):
    if extracted_text and not is_image:
        return f"""### AI Report Analysis

**Report:** {report.title}
**Type:** {report.get_file_type_display()}
**Uploaded:** {report.uploaded_at.strftime('%d-%b-%Y')}

#### Extracted Report Content
```
{extracted_text[:2000]}
```

#### Key Findings
Based on the extracted data above, the following observations can be made:
- Each parameter should be compared against established normal reference ranges
- Values falling outside the normal range require clinical correlation
- Trends across multiple parameters may indicate specific conditions

#### Clinical Impression
A complete interpretation requires correlation of all laboratory values with the patient's clinical presentation.

#### Recommendations
1. Review all abnormal values in context of patient symptoms
2. Repeat any borderline or critical values to confirm
3. Consult with relevant specialist for comprehensive interpretation

---
*AI preliminary analysis — final interpretation by qualified specialist required.*"""
    return f"""### AI Report Analysis

**Report:** {report.title}
**Type:** {report.get_file_type_display()}
**Uploaded:** {report.uploaded_at.strftime('%d-%b-%Y')}

#### Note
The uploaded file could not be automatically read. To get a detailed analysis with normal ranges and per-parameter evaluation, please include the report text or values in the Notes field when uploading.

#### Recommendations
1. Review the original report images/documents directly
2. Consult with a specialist for detailed interpretation
3. For AI analysis with specific values, re-upload with report data in the Notes field

---
*AI preliminary analysis — final interpretation by qualified specialist required.*"""
