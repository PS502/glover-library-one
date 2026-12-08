'use client';

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Camera, 
  Sparkles, 
  MapPin, 
  HeartHandshake, 
  CheckCircle2, 
  X, 
  Upload, 
  AlertCircle, 
  RotateCcw, 
  Gift, 
  ShieldCheck, 
  Lock, 
  Download, 
  RefreshCw, 
  Calendar, 
  ShieldAlert,
  BookOpen
} from 'lucide-react';
import Tesseract from 'tesseract.js';

interface Book {
  id: string;
  title: string;
  author: string;
  isbn?: string;
  tags: string[];
  shelf: string;
  recommendedBy?: string;
  isWhartonFaculty?: boolean;
  isCheckedOut: boolean;
  checkedOutBy?: string;
  borrowerEmail?: string;
  borrowerPhone?: string;
  dueDate?: string;
}

const CLASS_WEEKEND_OPTIONS = [
  { value: "2027-01-15", label: "Fri, Jan 15, 2027 (WEMBA 52)" },
  { value: "2027-01-16", label: "Sat, Jan 16, 2027 (WEMBA 52)" },
  { value: "2027-01-22", label: "Fri, Jan 22, 2027 (WEMBA 51)" },
  { value: "2027-01-23", label: "Sat, Jan 23, 2027 (WEMBA 51)" },
  { value: "2027-01-29", label: "Fri, Jan 29, 2027 (WEMBA 52)" },
  { value: "2027-01-30", label: "Sat, Jan 30, 2027 (WEMBA 52)" },
  { value: "2027-02-05", label: "Fri, Feb 5, 2027 (WEMBA 51)" },
  { value: "2027-02-06", label: "Sat, Feb 6, 2027 (WEMBA 51)" },
  { value: "2027-02-11", label: "Thu, Feb 11, 2027 (WEMBA 52)" },
  { value: "2027-02-12", label: "Fri, Feb 12, 2027 (WEMBA 52)" },
  { value: "2027-02-13", label: "Sat, Feb 13, 2027 (WEMBA 52)" },
  { value: "2027-02-18", label: "Thu, Feb 18, 2027 (WEMBA 51)" },
  { value: "2027-02-19", label: "Fri, Feb 19, 2027 (WEMBA 51)" },
  { value: "2027-02-20", label: "Sat, Feb 20, 2027 (WEMBA 51)" },
  { value: "2027-02-26", label: "Fri, Feb 26, 2027 (WEMBA 52)" },
  { value: "2027-02-27", label: "Sat, Feb 27, 2027 (WEMBA 52)" },
  { value: "2027-03-05", label: "Fri, Mar 5, 2027 (WEMBA 51)" },
  { value: "2027-03-06", label: "Sat, Mar 6, 2027 (WEMBA 51)" },
  { value: "2027-03-12", label: "Fri, Mar 12, 2027 (WEMBA 52)" },
  { value: "2027-03-13", label: "Sat, Mar 13, 2027 (WEMBA 52)" },
  { value: "2027-03-19", label: "Fri, Mar 19, 2027 (WEMBA 51)" },
  { value: "2027-03-20", label: "Sat, Mar 20, 2027 (WEMBA 51)" },
  { value: "2027-03-25", label: "Thu, Mar 25, 2027 (WEMBA 52)" },
  { value: "2027-03-26", label: "Fri, Mar 26, 2027 (WEMBA 52)" },
  { value: "2027-03-27", label: "Sat, Mar 27, 2027 (WEMBA 52)" },
  { value: "2027-04-09", label: "Fri, Apr 9, 2027 (WEMBA 52)" },
  { value: "2027-04-10", label: "Sat, Apr 10, 2027 (WEMBA 52)" },
  { value: "2027-04-30", label: "Fri, Apr 30, 2027 (WEMBA 52 — Term 4)" },
  { value: "2027-05-01", label: "Sat, May 1, 2027 (WEMBA 52 — Term 4)" },
  { value: "2027-05-21", label: "Fri, May 21, 2027 (WEMBA 52 — Term 4)" },
  { value: "2027-05-22", label: "Sat, May 22, 2027 (WEMBA 52 — Term 4)" },
];

export default function Home() {
  // User Profile State
  const [user, setUser] = useState({
    name: '',
    pennId: '',
    cohort: "WG'26",
    email: '',
    phone: '',
    isVerified: false,
    pennIdPhoto: null as string | null,
  });

  // Class Weekend Pickup Date State
  const todayStr = new Date().toISOString().split('T')[0];
  const upcomingDates = CLASS_WEEKEND_OPTIONS.filter((opt) => opt.value >= todayStr);
  const [pickupDate, setPickupDate] = useState<string>(
    upcomingDates.length > 0 ? upcomingDates[0].value : todayStr
  );

  // Admin Mode States
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminPasscode, setAdminPasscode] = useState('');
  const [adminError, setAdminError] = useState(false);

  // Optical Character Recognition (OCR) States
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const [isScanningPhoto, setIsScanningPhoto] = useState(false);
  const [ocrError, setOcrError] = useState('');
  const [ocrSuccess, setOcrSuccess] = useState('');

  // Active Modals & Filters
  const [activeModal, setActiveModal] = useState<
    'verify' | 'pdp' | 'return-scanning' | 'checkout' | 'return-confirm' | 'donate' | 'admin-login' | 'admin-panel' | 'verify-reminder' | null
  >(null);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [adminStockFilter, setAdminStockFilter] = useState<'all' | 'in-stock' | 'checked-out'>('all');

  const [donationForm, setDonationForm] = useState({
    title: '',
    author: '',
    tag: 'Strategic Management',
    donorName: '',
    donorCohort: "WG'26"
  });

  const whartonTags = [
    'All',
    'Wharton Faculty',
    'Strategic Management',
    'Macroeconomics',
    'Behavioral & Decision Science',
    'Operations',
    'Scaling',
    'Leadership & Culture',
    'Venture & Entrepreneurship',
    'Marketing',
    'AI for Business',
    'Finance',
    'Literature & Society'
  ];

  // Load saved user session
  useEffect(() => {
    const savedUser = localStorage.getItem('glover_library_user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        if (parsed.isVerified) {
          setUser(parsed);
        }
      } catch (e) {
        console.error("Failed to parse saved user state", e);
      }
    }
  }, []);

  // Sync live circulation status from Google Sheets on page load
  useEffect(() => {
    async function syncLiveCatalog() {
      try {
        const res = await fetch('/api/send-checkout');
        const statusMap = await res.json();

        setBooks((prev) =>
          prev.map((book) => {
            const record = statusMap[book.title.trim().toLowerCase()];
            if (
              record &&
              (record.status === 'requested' ||
                record.status === 'ready for pickup' ||
                record.status === 'collected' ||
                record.status === 'checked out' ||
                record.status === 'borrowed')
            ) {
              return {
                ...book,
                isCheckedOut: true,
                checkedOutBy: record.requestedBy || 'Classmate',
                dueDate: record.dueDate || ''
              };
            }
            return book;
          })
        );
      } catch (err) {
        console.error("Failed to sync live catalog status:", err);
      }
    }

    syncLiveCatalog();
  }, []);

  // Bilinear Canvas Preprocessing to boost Tesseract accuracy
  const preprocessImage = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(e.target?.result as string);
            return;
          }

          const scale = Math.max(1, 1200 / img.width);
          canvas.width = img.width * scale;
          canvas.height = img.height * scale;

          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imgData.data;

          // Grayscale & High Contrast Thresholding
          for (let i = 0; i < data.length; i += 4) {
            const avg = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
            const highContrast = avg > 130 ? 255 : avg < 90 ? 0 : avg;
            data[i] = highContrast;
            data[i + 1] = highContrast;
            data[i + 2] = highContrast;
          }

          ctx.putImageData(imgData, 0, 0);
          resolve(canvas.toDataURL('image/jpeg', 0.9));
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    });
  };

  // Dual-Pass High Accuracy OCR Handler
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsScanningPhoto(true);
    setOcrError('');
    setOcrSuccess('');

    try {
      const processedDataUrl = await preprocessImage(file);
      setUploadPreview(processedDataUrl);

      // Pass 1: Digits-only whitelist targeting the 8-digit PennID
      const idWorkerResult = await Tesseract.recognize(processedDataUrl, 'eng', {
        tessedit_char_whitelist: '0123456789',
      } as any);

      const idMatch = idWorkerResult.data.text.match(/\b\d{8}\b/);
      let detectedPennId = idMatch ? idMatch[0] : '';

      // Pass 2: Layout / Name reading
      const fullTextResult = await Tesseract.recognize(file, 'eng');
      const cleanUpper = fullTextResult.data.text.toUpperCase();

      const hasPennCardHeader =
        cleanUpper.includes('PENN') ||
        cleanUpper.includes('PENNCARD') ||
        cleanUpper.includes('UNIVERSITY');

      if (!hasPennCardHeader) {
        setOcrError('Card visual warning: Official banner not clearly detected. Please verify or edit your fields below.');
      }

      if (!detectedPennId) {
        const rawDigitsMatch = fullTextResult.data.text.match(/\b\d{8}\b/);
        if (rawDigitsMatch) detectedPennId = rawDigitsMatch[0];
      }

      // Filter noise words
      const ignoreWords = [
        'PENNCARD', 'PENNSYLVANIA', 'UNIVERSITY', 'WHARTON', 'SAMPLE', 
        'UNDERGRADUATE', 'GRADUATE', 'FACULTY', 'STAFF', 'EXPIRES', 'STUDENT'
      ];
      const candidateLines = fullTextResult.data.text
        .split('\n')
        .map((l) => l.trim())
        .filter(
          (l) => l.length > 2 && !ignoreWords.some((w) => l.toUpperCase().includes(w)) && !/\d/.test(l)
        );

      const detectedName = candidateLines.length > 0 ? candidateLines[0] : '';
      const autoPennKey = detectedName ? detectedName.toLowerCase().replace(/[^a-z]/g, '').slice(0, 8) : '';

      setUser((prev) => ({
        ...prev,
        name: detectedName || prev.name,
        pennId: detectedPennId || prev.pennId,
        email: prev.email || (autoPennKey ? `${autoPennKey}@wharton.upenn.edu` : prev.email),
        pennIdPhoto: processedDataUrl
      }));

      if (detectedPennId || detectedName) {
        setOcrSuccess(
          `Extracted: ${detectedName ? detectedName : ''} ${detectedPennId ? `• PennID: ${detectedPennId}` : ''}`
        );
      }
    } catch (err) {
      console.error(err);
      setOcrError('OCR processing encountered an issue. Please manually fill in your fields below.');
    } finally {
      setIsScanningPhoto(false);
    }
  };

  // Form Validation & Session Storage
  const handleSaveVerification = (e: React.FormEvent) => {
    e.preventDefault();
    setOcrError('');

    if (!uploadPreview && !user.pennIdPhoto) {
      alert("Mandatory: Please upload a photo of your physical PennID card.");
      return;
    }
    if (!user.name.trim() || !user.pennId.trim() || !user.cohort.trim() || !user.email.trim() || !user.phone.trim()) {
      alert("Mandatory: All fields (Photo, Name, PennID, Program/Cohort, Email, and Phone Number) are required to complete verification.");
      return;
    }

    const cleanEmail = user.email.trim().toLowerCase();
    if (!cleanEmail.endsWith('penn.edu')) {
      alert("Invalid Email: Your Penn Email must end with penn.edu (e.g. username@wharton.upenn.edu).");
      return;
    }

    const updatedUser = {
      ...user,
      name: user.name.trim(),
      pennId: user.pennId.trim(),
      email: cleanEmail,
      pennIdPhoto: uploadPreview || user.pennIdPhoto,
      isVerified: true
    };

    setUser(updatedUser);
    localStorage.setItem('glover_library_user', JSON.stringify(updatedUser));

    if (selectedBook) {
      setActiveModal('checkout');
    } else {
      setActiveModal(null);
    }
  };

  const handleTagToggle = (tag: string) => {
    if (tag === 'All') {
      setSelectedTags([]);
      return;
    }
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  // Snap +28 days forward to the next WEMBA class weekend date
  const getCalculatedDueDate = (basePickupStr?: string) => {
    let baseDate = new Date();
    if (basePickupStr) {
      const parts = basePickupStr.split('-');
      if (parts.length === 3) {
        baseDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
      }
    }
    baseDate.setHours(0, 0, 0, 0);
    baseDate.setDate(baseDate.getDate() + 28);

    const nextClass = CLASS_WEEKEND_OPTIONS.find((opt) => {
      const p = opt.value.split('-');
      const d = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
      d.setHours(0, 0, 0, 0);
      return d >= baseDate;
    });

    if (nextClass) {
      const p = nextClass.value.split('-');
      const snapped = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
      return snapped.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }

    return baseDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Complete Catalog of 91 Books
  const [books, setBooks] = useState<Book[]>([
    { id: '1', title: "A Culture of Growth", author: "Joel Mokyr", isbn: "978-0691168883", tags: ["Strategic Management", "Macroeconomics"], shelf: "Dewey 330 - Economics", isCheckedOut: false },
    { id: '2', title: "A Giant Leap", author: "Robert Wachter", isbn: "978-0071840118", tags: ["Operations", "Scaling"], shelf: "Dewey 658 - Operations", isCheckedOut: false },
    { id: '3', title: "A Wonderful Life", author: "Frank Martela", isbn: "978-0062958440", tags: ["Literature & Society"], shelf: "Dewey 170 - Philosophy", isCheckedOut: false },
    { id: '4', title: "Bad Samaritans", author: "Ha-Joon Chang", isbn: "978-1596915985", tags: ["Macroeconomics"], shelf: "Dewey 330 - Global Economy", isCheckedOut: false },
    { id: '5', title: "Brick by Brick", author: "David Robertson", isbn: "978-0307951601", tags: ["Wharton Faculty", "Scaling", "Strategic Management"], shelf: "Dewey 658 - Strategy", isWhartonFaculty: true, isCheckedOut: false },
    { id: '6', title: "Change by Design", author: "Tim Brown", isbn: "978-0061766084", tags: ["Behavioral & Decision Science", "Marketing"], shelf: "Dewey 658 - Design Thinking", isCheckedOut: false },
    { id: '7', title: "Chokepoints", author: "Edward Fishman", isbn: "978-0063236028", tags: ["Strategic Management", "Macroeconomics"], shelf: "Dewey 320 - Geopolitics", isCheckedOut: false },
    { id: '8', title: "Clear Thinking", author: "Shane Parrish", isbn: "978-0593086193", tags: ["Behavioral & Decision Science"], shelf: "Dewey 153 - Cognition", recommendedBy: "Gerald
