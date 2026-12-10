import { ReactNode } from "react";

/**
 * Types for the classes feature. Rows come from `getKlokoClasses` / `getKlokoMyClasses` in
 * libraries_php/kloko/kloko.php (`POST api.php/classes` and `POST api.php/myclasses`); classes are created and
 * updated through the generic `api.php/event` entity (klokoconfig.php).
 */

export type ClassRole = "dancer" | "teacher";

/** A class as listed by `api.php/classes`. Times are ISO strings from the API, or `Date`s for classes just added locally. */
export type ClassItem = {
  id: number;
  title: string;
  start_time: string | Date;
  end_time: string | Date;
  duration: number;
  instructor_id: number;
  instructor: string;
  max_participants: number;
  /** Sum of tickets sold; null when none have been sold. */
  currentEnrollment: number | null;
  /** Always false from the API (kept for reference). */
  multiday?: boolean | number;
  /** Only set on classes created in the UI as multi-day events. */
  isMultiDay?: boolean;
  lat: string | number | null;
  lng: string | number | null;
  currency: string;
  price: number | string;
  keywords: string | null;
  location: string | null;
  /** Only when searching by location. */
  distance?: number;
};

export type ClassRepeatType = "daily" | "weekly" | "monthly";

export type ClassRepeatPattern = {
  enabled: boolean;
  type: ClassRepeatType;
  /** `yyyy-MM-dd` from the date input. */
  until: string;
};

/** Add/edit class form state. Date inputs hold strings (`yyyy-MM-ddTHH:mm` or `yyyy-MM-dd`). */
export type ClassFormData = {
  id?: number;
  title: string;
  start_time: string;
  end_time: string;
  location: string;
  lat: string | number | null;
  lng: string | number | null;
  max_participants: number;
  currentEnrollment: number | null;
  isMultiDay: boolean;
  description: string;
  keywords: string | null;
  currency: string;
  price: number | string;
  overlay_text: string;
  enable_bookings: string;
  show_as_news: string;
  repeatPattern: ClassRepeatPattern;
};

/** What `addClass` / `updateClass` receive from the form: times are converted to `Date`s. */
export type ClassSubmitData = Omit<ClassFormData, "start_time" | "end_time"> & {
  start_time: Date;
  end_time: Date;
  duration: number;
};

/** `POST api.php/classes` / `myclasses` body. */
export type ClassSearchRequest = {
  search: string;
};

export type ClassContextType = {
  classes: ClassItem[];
  addClass: (newClass: ClassSubmitData) => Promise<void>;
  updateClass: (id: number, updatedClass: Partial<ClassItem> | ClassSubmitData) => void;
  deleteClass: (id: number) => void;
  search: string;
  setSearch: (search: string) => void;
  role: ClassRole;
  setRole: (role: ClassRole) => void;
};

export type ClassProviderProps = {
  children?: ReactNode;
  currentRole: ClassRole;
};

export type ClassesProps = {
  role?: ClassRole;
  className?: string;
};

export type ClassCardVariant = "desktop" | "mobile" | "search";

export type ClassCardProps = {
  cls: ClassItem;
  onClick: (cls: ClassItem) => void;
  onEdit?: (cls: ClassItem) => void;
  variant?: ClassCardVariant;
};

export type AddClassModalProps = {
  isOpen: boolean;
  onClose: () => void;
  classToEdit: ClassItem | null;
  currentDate?: Date;
};

export type BookingModalProps = {
  isOpen: boolean;
  onClose: () => void;
  classData: ClassItem;
};

export type DesktopSearchProps = {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  setIsAddModalOpen: (open: boolean) => void;
};

export type MobileNavigationProps = DesktopSearchProps & {
  role: ClassRole;
  selectedDate: Date;
  navigateDay: (direction: "prev" | "next") => void;
};

export type MobileDayViewProps = {
  selectedDate: Date;
  getDayClasses: (date: Date) => ClassItem[];
  handleClassClick: (cls: ClassItem) => void;
  handleEditClass: (cls: ClassItem) => void;
};

export type SearchResultsProps = {
  filteredClasses: ClassItem[];
  handleClassClick: (cls: ClassItem) => void;
};
