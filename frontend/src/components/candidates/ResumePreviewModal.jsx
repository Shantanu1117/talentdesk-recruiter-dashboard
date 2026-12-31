import { useEffect, useState } from 'react';
import { Download, FileText, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { candidateService } from '../../services/candidateService';
import { extractApiError } from '../../utils/formatters';

export const ResumePreviewModal = ({ open, onClose, candidate }) => {
  const [pdfUrl, setPdfUrl] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !candidate?._id) return undefined;
    let objectUrl = null;
    let active = true;

    const loadResume = async () => {
      setLoading(true);
      try {
        const blob = await candidateService.fetchResumeBlob(candidate._id, true);
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setPdfUrl(objectUrl);
      } catch (err) {
        toast.error(extractApiError(err, 'Unable to load resume preview.'));
      } finally {
        if (active) setLoading(false);
      }
    };

    loadResume();

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      setPdfUrl(null);
    };
  }, [open, candidate?._id]);

  const handleDownload = async () => {
    if (!candidate?._id) return;
    try {
      const blob = await candidateService.fetchResumeBlob(candidate._id, false);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${candidate.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-resume.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast.success('Resume downloaded.');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to download resume.'));
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={candidate ? `${candidate.name} — Resume` : 'Resume Preview'}
      subtitle="Generated structured PDF preview from candidate profile records"
      size="xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button onClick={handleDownload}>
            <Download className="h-3.5 w-3.5" />
            Download PDF
          </Button>
        </>
      }
    >
      <div className="min-h-[480px] rounded-lg border border-slate-200 bg-slate-100 overflow-hidden flex items-center justify-center">
        {loading ? (
          <div className="flex flex-col items-center gap-2 text-slate-500">
            <Loader2 className="h-6 w-6 animate-spin text-brand-700" />
            <span className="text-xs font-medium">Loading PDF preview...</span>
          </div>
        ) : pdfUrl ? (
          <iframe
            title={`${candidate?.name} Resume`}
            src={pdfUrl}
            className="h-[520px] w-full border-0 bg-white"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-slate-400">
            <FileText className="h-8 w-8" />
            <span className="text-xs">Resume preview unavailable. Use Download PDF instead.</span>
          </div>
        )}
      </div>
    </Modal>
  );
};
