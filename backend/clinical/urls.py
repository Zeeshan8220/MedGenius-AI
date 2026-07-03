from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register('patients', views.PatientViewSet, basename='patient')
router.register('visits', views.VisitViewSet, basename='visit')
router.register('reports', views.MedicalReportViewSet, basename='report')

urlpatterns = [
    path('', include(router.urls)),
    path('ai/summary/', views.ai_summary, name='ai-summary'),
    path('ai/drug-check/', views.ai_drug_check, name='ai-drug-check'),
    path('ai/diagnosis/', views.ai_diagnosis, name='ai-diagnosis'),
    path('ai/prescription/', views.ai_prescription, name='ai-prescription'),
    path('ai/analyze-report/', views.analyze_medical_report, name='analyze-report'),
    path('dashboard/', views.dashboard_stats, name='dashboard-stats'),
]
