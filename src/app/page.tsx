'use client';

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Sparkles, 
  MapPin, 
  HeartHandshake, 
  CheckCircle2, 
  X, 
  RotateCcw, 
  Gift, 
  ShieldCheck, 
  Lock, 
  Download, 
  RefreshCw, 
  Calendar, 
  ShieldAlert,
  BookOpen,
  UserCheck
} from 'lucide-react';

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
  { value: "20
