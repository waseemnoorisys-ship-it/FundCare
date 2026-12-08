import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  FileUp,
  Eye,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Loader2,
  Image as ImageIcon,
  Trash2,
  Plus,
  Sparkles
} from 'lucide-react';
import { PatientLayout } from '../../../components/PatientLayout';
import { api } from '../../../api/client';

export const resolveImageUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('blob:') || url.startsWith('data:')) {
    return url;
  }
  return `http://localhost:5000${url.startsWith('/') ? '' : '/'}${url}`;
};

export function Step2AddPapers() {
  const navigate = useNavigate();
  const campaignId = sessionStorage.getItem('active_campaign_id') || '';

  // Multi-image states (up to 4 images, minimum 1 required)
  const [images, setImages] = useState([]);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Document states
  const [doctorReport, setDoctorReport] = useState(null);
  const [costPaper, setCostPaper] = useState(null);
  const [patientId, setPatientId] = useState(null);

  const [uploadingCategory, setUploadingCategory] = useState(null);
  const [error, setError] = useState('');

  const imageInputRef = useRef();
  const doctorInputRef = useRef();
  const costInputRef = useRef();
  const idInputRef = useRef();

  // Load existing draft if present
  useEffect(() => {
    api.get('/campaigns/me')
      .then((res) => {
        const camp = res.data?.data;
        if (camp?._id) {
          sessionStorage.setItem('active_campaign_id', camp._id);
        }
        if (camp?.images && Array.isArray(camp.images) && camp.images.length > 0) {
          setImages(camp.images);
        }
      })
      .catch(() => {});
  }, []);

  // Handle uploading photos into the carousel
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (images.length >= 4) {
      setError('You can upload a maximum of 4 images for the campaign carousel.');
      return;
    }

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPG, PNG, WEBP).');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('Image file size must be under 10 MB.');
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setUploadingImage(true);
    setError('');

    const formData = new FormData();
    formData.append('category', 'patient_photo');
    formData.append('file', file);
    if (campaignId) formData.append('campaignId', campaignId);

    try {
      const res = await api.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      const docData = res.data.data;
      const fileUrl = docData.fileUrl ? resolveImageUrl(docData.fileUrl) : (localPreview || '');

      const newImage = {
        url: fileUrl,
        caption: images.length === 0 ? 'Primary Patient Photo' : `Medical Document ${images.length + 1}`,
        type: images.length === 0 ? 'patient_photo' : 'hospital_estimate',
        name: docData.originalName
      };

      const updatedImages = [...images, newImage];
      setImages(updatedImages);

      // Autosave to campaign draft
      const activeId = campaignId || sessionStorage.getItem('active_campaign_id');
      if (activeId) {
        await api.patch(`/campaigns/${activeId}`, {
          images: updatedImages,
          wizardStep: 2
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload photo. Please try a different image.');
    } finally {
      setUploadingImage(false);
      if (imageInputRef.current) imageInputRef.current.value = '';
    }
  };

  const handleRemoveImage = async (indexToRemove) => {
    const updatedImages = images.filter((_, idx) => idx !== indexToRemove);
    setImages(updatedImages);
    if (campaignId) {
      await api.patch(`/campaigns/${campaignId}`, {
        images: updatedImages
      });
    }
  };

  const handleFileUpload = async (e, category) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      setError('File size exceeds the 15 MB limit.');
      return;
    }

    setUploadingCategory(category);
    setError('');

    const formData = new FormData();
    formData.append('category', category);
    formData.append('file', file);
    if (campaignId) formData.append('campaignId', campaignId);

    try {
      const res = await api.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      const docData = res.data.data;
      const uploadedInfo = {
        id: docData.documentId,
        name: docData.originalName,
        size: (docData.fileSize / 1024).toFixed(1) + ' KB'
      };

      if (category === 'doctor_letter') setDoctorReport(uploadedInfo);
      if (category === 'cost_estimate') setCostPaper(uploadedInfo);
      if (category === 'patient_id') setPatientId(uploadedInfo);

      if (campaignId) {
        await api.patch(`/campaigns/${campaignId}`, {
          documents: [docData.documentId],
          wizardStep: 3
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload document.');
    } finally {
      setUploadingCategory(null);
    }
  };

  const handleViewDocument = async (docId) => {
    try {
      const res = await api.get(`/documents/${docId}/view-token`);
      const streamUrl = `http://localhost:5000${res.data.data.viewUrl}`;
      window.open(streamUrl, '_blank');
    } catch (err) {
      alert('Could not generate view link: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleNext = async () => {
    // 100% Compulsory Validation Rule
    if (images.length === 0) {
      setError('At least 1 patient photo or hospital document image is 100% compulsory to proceed.');
      return;
    }
    const activeId = campaignId || sessionStorage.getItem('active_campaign_id');
    if (activeId) {
      try {
        await api.patch(`/campaigns/${activeId}`, {
          images,
          wizardStep: 3
        });
      } catch (err) {
        console.warn('Draft sync warning:', err);
      }
    }
    navigate('/patient/wizard/step-3');
  };

  return (
    <PatientLayout>
      <div className="w-full max-w-lg bg-white border border-slate-200/90 rounded-3xl p-7 sm:p-9 shadow-[0_10px_35px_rgba(0,0,0,0.05)] text-left">
        {/* Stepper Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between text-xs font-bold mb-2">
            <span className="text-[#0d6e64] flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-[#0d6e64] text-white flex items-center justify-center text-[11px]">2</span>
              Add Photos & Papers
            </span>
            <span className="text-slate-400">Step 2 of 4</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div className="bg-gradient-to-r from-teal-600 to-[#0d6e64] h-full w-2/4 rounded-full transition-all duration-300" />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-slate-900 mb-1 tracking-tight">Upload Campaign Photos</h1>
        <p className="text-xs text-slate-500 mb-6">
          Real patient & hospital photos build trust and boost donations by 5x.
        </p>

        {error && (
          <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        {/* 1. COMPULSORY PHOTO CAROUSEL SECTION */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold text-slate-900">Campaign Photos</span>
              <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">
                1 Required (100% Compulsory)
              </span>
            </div>
            <span className="text-xs font-semibold text-slate-400">{images.length}/4 uploaded</span>
          </div>

          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageUpload}
          />

          {/* Image Thumbnail Grid */}
          <div className="grid grid-cols-2 gap-3 mb-3">
            {images.map((img, idx) => (
              <div
                key={idx}
                className="relative group rounded-2xl overflow-hidden border border-slate-200 aspect-4/3 bg-slate-100 shadow-2xs"
              >
                <img
                  src={resolveImageUrl(img.url)}
                  alt={img.caption || `Uploaded ${idx + 1}`}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80';
                  }}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex flex-col justify-between p-2.5">
                  <div className="flex justify-between items-start">
                    <span className="px-2 py-0.5 rounded-full bg-black/60 text-white text-[10px] font-bold backdrop-blur-xs">
                      {idx === 0 ? '★ Cover Photo' : `Slide ${idx + 1}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="w-6 h-6 rounded-full bg-rose-500 text-white flex items-center justify-center opacity-90 hover:opacity-100 transition-opacity cursor-pointer shadow-xs"
                      title="Remove image"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                  <span className="text-[10px] text-white font-medium truncate drop-shadow-xs">
                    {img.caption}
                  </span>
                </div>
              </div>
            ))}

            {/* Upload Button Slot if < 4 images */}
            {images.length < 4 && (
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                disabled={uploadingImage}
                className="rounded-2xl border-2 border-dashed border-teal-300 hover:border-teal-500 bg-teal-50/50 hover:bg-teal-50 flex flex-col items-center justify-center p-4 transition-all cursor-pointer aspect-4/3 group"
              >
                {uploadingImage ? (
                  <Loader2 className="w-6 h-6 animate-spin text-[#0d6e64]" />
                ) : (
                  <>
                    <div className="w-10 h-10 rounded-full bg-teal-100 group-hover:scale-110 flex items-center justify-center text-teal-800 transition-transform mb-2">
                      <Plus className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold text-teal-900">
                      {images.length === 0 ? 'Add Patient Photo *' : 'Add Another Photo'}
                    </span>
                    <span className="text-[10px] text-teal-700/80 mt-0.5">JPG, PNG up to 10MB</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* 2. OPTIONAL HOSPITAL ESTIMATE & DOCTOR PAPERS */}
        <div className="pt-5 border-t border-slate-100 space-y-3 mb-8">
          <p className="text-xs font-extrabold text-slate-800 mb-2">Hospital Verification Documents (Optional but recommended)</p>

          {/* Doctor Letter */}
          <input
            ref={doctorInputRef}
            type="file"
            accept="image/*,.pdf"
            className="hidden"
            onChange={(e) => handleFileUpload(e, 'doctor_letter')}
          />
          <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/60 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${doctorReport ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200/80 text-slate-600'}`}>
                {uploadingCategory === 'doctor_letter' ? <Loader2 className="w-4 h-4 animate-spin text-[#0d6e64]" /> : doctorReport ? <CheckCircle2 className="w-4 h-4" /> : <FileUp className="w-4 h-4" />}
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800">Doctor Report / Prescription</p>
                <p className="text-[10px] text-slate-500">{doctorReport ? doctorReport.name : 'Diagnosis note'}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => doctorInputRef.current?.click()}
              className="text-xs font-bold text-[#0d6e64] hover:underline cursor-pointer"
            >
              {doctorReport ? 'Replace' : 'Upload'}
            </button>
          </div>

          {/* Cost Estimate */}
          <input
            ref={costInputRef}
            type="file"
            accept="image/*,.pdf"
            className="hidden"
            onChange={(e) => handleFileUpload(e, 'cost_estimate')}
          />
          <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/60 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${costPaper ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200/80 text-slate-600'}`}>
                {uploadingCategory === 'cost_estimate' ? <Loader2 className="w-4 h-4 animate-spin text-[#0d6e64]" /> : costPaper ? <CheckCircle2 className="w-4 h-4" /> : <FileUp className="w-4 h-4" />}
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800">Hospital Cost Estimate</p>
                <p className="text-[10px] text-slate-500">{costPaper ? costPaper.name : 'Quotation or bill'}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => costInputRef.current?.click()}
              className="text-xs font-bold text-[#0d6e64] hover:underline cursor-pointer"
            >
              {costPaper ? 'Replace' : 'Upload'}
            </button>
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={handleNext}
            className={`w-full py-3.5 rounded-2xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer ${
              images.length > 0
                ? 'bg-gradient-to-r from-teal-700 to-[#0d6e64] hover:from-teal-800 hover:to-[#0a574f] text-white shadow-teal-900/10'
                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
            }`}
          >
            <span>Continue to Step 3</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <p className="text-center text-[11px] text-slate-400">
            {images.length > 0 ? '✓ Ready to proceed' : '⚠️ You must upload at least 1 image to proceed'}
          </p>
        </div>
      </div>
    </PatientLayout>
  );
}
