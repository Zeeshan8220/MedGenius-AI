from rest_framework import serializers
from .models import Patient, Visit, MedicalReport

class PatientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Patient
        fields = ['id', 'name', 'age', 'gender', 'phone', 'address', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']

class VisitSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.name', read_only=True)

    class Meta:
        model = Visit
        fields = ['id', 'patient', 'patient_name', 'doctor', 'date', 'symptoms', 'diagnosis', 'prescription', 'notes', 'follow_up_date']
        read_only_fields = ['id', 'doctor', 'date']

class PatientDetailSerializer(serializers.ModelSerializer):
    visits = VisitSerializer(many=True, read_only=True)

    class Meta:
        model = Patient
        fields = ['id', 'name', 'age', 'gender', 'phone', 'address', 'created_at', 'updated_at', 'visits']

class AISummaryInputSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=200)
    age = serializers.IntegerField()
    gender = serializers.CharField(max_length=10)
    symptoms = serializers.CharField()
    vitals = serializers.CharField(required=False, allow_blank=True)
    history = serializers.CharField(required=False, allow_blank=True)
    notes = serializers.CharField(required=False, allow_blank=True)

class DrugCheckSerializer(serializers.Serializer):
    drugs = serializers.ListField(child=serializers.CharField(max_length=200))

class DiagnosisInputSerializer(serializers.Serializer):
    age = serializers.IntegerField()
    gender = serializers.CharField(max_length=10)
    symptoms = serializers.CharField()
    history = serializers.CharField(required=False, allow_blank=True)

class PrescriptionInputSerializer(serializers.Serializer):
    patient_name = serializers.CharField(max_length=200)
    age = serializers.IntegerField()
    gender = serializers.CharField(max_length=10)
    diagnosis = serializers.CharField()
    medicines = serializers.ListField(child=serializers.DictField())
    notes = serializers.CharField(required=False, allow_blank=True)

class MedicalReportSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.name', read_only=True)

    class Meta:
        model = MedicalReport
        fields = ['id', 'patient', 'patient_name', 'doctor', 'title', 'file', 'file_type', 'notes', 'ai_analysis', 'uploaded_at']
        read_only_fields = ['id', 'doctor', 'ai_analysis', 'uploaded_at']
