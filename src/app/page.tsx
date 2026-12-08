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
  Radio, 
  Upload, 
  AlertCircle, 
  RotateCcw, 
  Gift, 
  ShieldCheck, 
  Lock, 
  Download, 
  RefreshCw, 
  Calendar, 
  ShieldAlert 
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
  { value: "2027-02-11", label: "Thu, Feb 11, 2027 (WEMBA 52 — Block Week)" },
  { value: "2027-02-12", label: "Fri, Feb 12, 2027 (WEMBA 52 — Block Week)" },
  { value: "2027-02-13", label: "Sat, Feb 13, 2027 (WEMBA 52 — Block Week)" },
  { value: "2027-02-18", label: "Thu, Feb 18, 2027 (WEMBA 51 — Block Week)" },
  { value: "2027-02-19", label: "Fri, Feb 19, 2027 (WEMBA 51 — Block Week)" },
  { value: "2027-02-20", label: "Sat, Feb 20, 2027 (WEMBA 51 — Block Week)" },
  { value: "2027-02-26", label: "Fri, Feb 26, 2027 (WEMBA 52)" },
  { value: "2027-02-27", label: "Sat, Feb 27, 2027 (WEMBA 52)" },
  { value: "2027-03-05", label: "Fri, Mar 5, 2027 (WEMBA 51)" },
  { value: "2027-03-06", label: "Sat, Mar 6, 2027 (WEMBA 51)" },
  { value: "2027-03-12", label: "Fri, Mar 12, 2027 (WEMBA 52)" },
  { value: "2027-03-13", label: "Sat, Mar 13, 2027 (WEMBA 52)" },
  { value: "2027-03-19", label: "Fri, Mar 19, 2027 (WEMBA 51)" },
  { value: "2027-03-20", label: "Sat, Mar 20, 2027 (WEMBA 51)" },
  { value: "2027-03-25", label: "Thu, Mar 25, 2027 (WEMBA 52 — Block Week)" },
  { value: "2027-03-26", label: "Fri, Mar 26, 2027 (WEMBA 52 — Block Week)" },
  { value: "2027-03-27", label: "Sat, Mar 27, 2027 (WEMBA 52 — Block Week)" },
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
    'verify' | 'pdp' | 'rfid-scanning' | 'return-scanning' | 'checkout' | 'return-confirm' | 'donate' | 'admin-login' | 'admin-panel' | 'verify-reminder' | null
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
      const webhookUrl = process.env.NEXT_PUBLIC_GOOGLE_SHEETS_WEBHOOK_URL;
      if (!webhookUrl) return;

      try {
        const res = await fetch(webhookUrl);
        const statusMap = await res.json();
        if (!statusMap || statusMap.error) return;

        setBooks((prev) =>
          prev.map((book) => {
            const record = statusMap[book.title.trim().toLowerCase()];
            if (record && (record.status === 'requested' || record.status === 'checked out' || record.status === 'borrowed')) {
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

  // Calculate 28-day due date anchored to the selected class weekend pickup date
  const getCalculatedDueDate = (basePickupStr?: string) => {
    let baseDate = new Date();
    if (basePickupStr) {
      const parts = basePickupStr.split('-');
      if (parts.length === 3) {
        baseDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
      }
    }
    baseDate.setDate(baseDate.getDate() + 28);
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
    { id: '8', title: "Clear Thinking", author: "Shane Parrish", isbn: "978-0593086193", tags: ["Behavioral & Decision Science"], shelf: "Dewey 153 - Cognition", recommendedBy: "Gerald Glover (WG'26)", isCheckedOut: false },
    { id: '9', title: "Close the Gap & Get Your Share", author: "A. J. Cacho", tags: ["Marketing", "Finance"], shelf: "Dewey 658 - Sales", isCheckedOut: false },
    { id: '10', title: "Culpability", author: "Bruce Holsinger", isbn: "978-0593491416", tags: ["Literature & Society"], shelf: "Dewey 813 - Fiction", isCheckedOut: false },
    { id: '11', title: "Dark Horse", author: "Todd Rose & Ogi Ogas", isbn: "978-0062683632", tags: ["Leadership & Culture"], shelf: "Dewey 158 - Performance", isCheckedOut: false },
    { id: '12', title: "Democracy's Detectives", author: "James T. Hamilton", isbn: "978-0674545588", tags: ["Literature & Society"], shelf: "Dewey 070 - Media", isCheckedOut: false },
    { id: '13', title: "Do the Right Thing", author: "Parker", tags: ["Leadership & Culture"], shelf: "Dewey 174 - Ethics", isCheckedOut: false },
    { id: '14', title: "Excellent Advice for Living", author: "Kevin Kelly", isbn: "978-0593654521", tags: ["Leadership & Culture"], shelf: "Dewey 170 - Life Strategy", isCheckedOut: false },
    { id: '15', title: "Finding My Virginity", author: "Richard Branson", isbn: "978-1524760205", tags: ["Venture & Entrepreneurship", "Scaling"], shelf: "Dewey 920 - Biography", isCheckedOut: false },
    { id: '16', title: "First, Break All the Rules", author: "Marcus Buckingham & Curt Coffman", isbn: "978-1599928968", tags: ["Leadership & Culture", "Operations"], shelf: "Dewey 658 - Management", isCheckedOut: false },
    { id: '17', title: "Fizz", author: "Zyman", tags: ["Marketing"], shelf: "Dewey 658 - Branding", isCheckedOut: false },
    { id: '18', title: "Good Boss, Bad Boss", author: "Robert I. Sutton", isbn: "978-0446556408", tags: ["Leadership & Culture"], shelf: "Dewey 658 - Leadership", isCheckedOut: false },
    { id: '19', title: "High Output Management", author: "Andrew S. Grove", isbn: "978-0679762881", tags: ["Operations", "Scaling"], shelf: "Dewey 658 - Operations", isCheckedOut: false },
    { id: '20', title: "High-Hanging Fruit", author: "Mark Rampolla", isbn: "978-1101980751", tags: ["Venture & Entrepreneurship"], shelf: "Dewey 658 - Startups", isCheckedOut: false },
    { id: '21', title: "History Has Begun", author: "Bruno Maçães", isbn: "978-0197546505", tags: ["Macroeconomics", "Literature & Society"], shelf: "Dewey 320 - Political Theory", isCheckedOut: false },
    { id: '22', title: "How to American", author: "Jimmy O. Yang", isbn: "978-0316562560", tags: ["Literature & Society"], shelf: "Dewey 792 - Memoir", isCheckedOut: false },
    { id: '23', title: "How We Work", author: "Leah Weiss", isbn: "978-0062688002", tags: ["Leadership & Culture", "Behavioral & Decision Science"], shelf: "Dewey 158 - Mindfulness", isCheckedOut: false },
    { id: '24', title: "Interior Chinatown", author: "Charles Yu", isbn: "978-0525521198", tags: ["Literature & Society"], shelf: "Dewey 813 - Fiction", isCheckedOut: false },
    { id: '25', title: "It's Your Ship", author: "Michael Abrashoff", isbn: "978-0937552131", tags: ["Leadership & Culture"], shelf: "Dewey 658 - Command", isCheckedOut: false },
    { id: '26', title: "Klara and the Sun", author: "Kazuo Ishiguro", isbn: "978-0593318171", tags: ["AI for Business", "Literature & Society"], shelf: "Dewey 823 - Fiction", isCheckedOut: false },
    { id: '27', title: "Lead with a Story", author: "Paul Smith", isbn: "978-0814420300", tags: ["Leadership & Culture", "Marketing"], shelf: "Dewey 658 - Communication", isCheckedOut: false },
    { id: '28', title: "Leading Change", author: "John P. Kotter", isbn: "978-1422186435", tags: ["Leadership & Culture", "Strategic Management"], shelf: "Dewey 658 - Change Management", isCheckedOut: false },
    { id: '29', title: "Leading Out Loud", author: "Terry Pearce", isbn: "978-1118430880", tags: ["Leadership & Culture"], shelf: "Dewey 658 - Executive Presence", isCheckedOut: false },
    { id: '30', title: "Looptail", author: "Bruce Poon Tip", isbn: "978-0241969243", tags: ["Venture & Entrepreneurship", "Leadership & Culture"], shelf: "Dewey 658 - Social Enterprise", isCheckedOut: false },
    { id: '31', title: "Man's Search for Meaning", author: "Viktor E. Frankl", isbn: "978-0807014295", tags: ["Behavioral & Decision Science", "Literature & Society"], shelf: "Dewey 150 - Psychology", isCheckedOut: false },
    { id: '32', title: "Meditations for Mortals", author: "Oliver Burkeman", isbn: "978-0593443316", tags: ["Behavioral & Decision Science"], shelf: "Dewey 158 - Time & Life", isCheckedOut: false },
    { id: '33', title: "Moneyball", author: "Michael Lewis", isbn: "978-0393324815", tags: ["Behavioral & Decision Science", "Operations"], shelf: "Dewey 796 - Analytics", isCheckedOut: false },
    { id: '34', title: "Move", author: "Parag Khanna", isbn: "978-1982146634", tags: ["Macroeconomics"], shelf: "Dewey 304 - Demographics", isCheckedOut: false },
    { id: '35', title: "No Fear of Failure", author: "Gary Burnison", isbn: "978-1118105740", tags: ["Leadership & Culture"], shelf: "Dewey 658 - Executive Leadership", isCheckedOut: false },
    { id: '36', title: "North Woods", author: "Daniel Mason", isbn: "978-0593597033", tags: ["Literature & Society"], shelf: "Dewey 813 - Fiction", isCheckedOut: false },
    { id: '37', title: "Obviously Awesome", author: "April Dunford", isbn: "978-1999023003", tags: ["Marketing", "Scaling"], shelf: "Dewey 658 - Product Positioning", isCheckedOut: false },
    { id: '38', title: "Operations Strategy", author: "Jan A. Van Mieghem", isbn: "978-0982828601", tags: ["Wharton Faculty", "Operations"], shelf: "Dewey 658 - Operations", isWhartonFaculty: true, isCheckedOut: false },
    { id: '39', title: "Our Least Important Asset", author: "Peter Cappelli", isbn: "978-0190000000", tags: ["Wharton Faculty", "Leadership & Culture", "Finance"], shelf: "Dewey 658 - Human Capital", isWhartonFaculty: true, isCheckedOut: false },
    { id: '40', title: "Out of the Gobi", author: "Weijian Shan", isbn: "978-1119529125", tags: ["Finance", "Macroeconomics"], shelf: "Dewey 920 - Private Equity", isCheckedOut: false },
    { id: '41', title: "Outside In / Inside Out", author: "Lance Mortlock", isbn: "978-1988383200", tags: ["Strategic Management"], shelf: "Dewey 658 - Strategy", isCheckedOut: false },
    { id: '42', title: "Parachuting Cats Into Borneo", author: "Alan Kline & Rick Thoman", isbn: "978-1599920115", tags: ["Strategic Management"], shelf: "Dewey 658 - Systems Thinking", isCheckedOut: false },
    { id: '43', title: "Pedal to the Metal Leadership", author: "Arlen Burger", tags: ["Leadership & Culture"], shelf: "Dewey 658 - Executive Coaching", isCheckedOut: false },
    { id: '44', title: "Platform Revolution", author: "Geoffrey G. Parker et al.", isbn: "978-0393249132", tags: ["Scaling", "AI for Business", "Strategic Management"], shelf: "Dewey 658 - Platform Business Models", isCheckedOut: false },
    { id: '45', title: "Playground", author: "Richard Powers", isbn: "978-0393868142", tags: ["Literature & Society"], shelf: "Dewey 813 - Fiction", isCheckedOut: false },
    { id: '46', title: "Poverty, by America", author: "Matthew Desmond", isbn: "978-0593239919", tags: ["Macroeconomics", "Literature & Society"], shelf: "Dewey 362 - Social Policy", isCheckedOut: false },
    { id: '47', title: "Read Write Own", author: "Chris Dixon", isbn: "978-0593731512", tags: ["AI for Business", "Venture & Entrepreneurship"], shelf: "Dewey 004 - Decentralized Tech", isCheckedOut: false },
    { id: '48', title: "Repeatability", author: "Chris Zook & James Allen", isbn: "978-1422173305", tags: ["Scaling", "Strategic Management"], shelf: "Dewey 658 - Business Models", isCheckedOut: false },
    { id: '49', title: "Samuelson Friedman", author: "Nicholas Wapshott", isbn: "978-0393245110", tags: ["Macroeconomics", "Finance"], shelf: "Dewey 330 - Economic Thought", isCheckedOut: false },
    { id: '50', title: "Scaling Up Excellence", author: "Robert I. Sutton & Huggy Rao", isbn: "978-0385348362", tags: ["Scaling", "Operations"], shelf: "Dewey 658 - Organizational Scale", isCheckedOut: false },
    { id: '51', title: "Stacking the Deck", author: "David Geffen", tags: ["Venture & Entrepreneurship"], shelf: "Dewey 658 - Negotiation", isCheckedOut: false },
    { id: '52', title: "Stocks for the Long Run", author: "Jeremy Siegel", isbn: "978-0071800518", tags: ["Wharton Faculty", "Finance", "Macroeconomics"], shelf: "Dewey 332 - Investments", isWhartonFaculty: true, isCheckedOut: false },
    { id: '53', title: "Strategy from the Outside In", author: "George S. Day & Christine Moorman", isbn: "978-0071739344", tags: ["Wharton Faculty", "Strategic Management", "Marketing"], shelf: "Dewey 658 - Market-Driven Strategy", isWhartonFaculty:
