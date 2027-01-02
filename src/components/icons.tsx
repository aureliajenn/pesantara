type IconProps = {
  className?: string;
};

// Icon-only buttons need an aria-label.
function createIcon(path: string) {
  return function Icon({ className = "size-5" }: IconProps) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={`shrink-0 ${className}`}
      >
        <path d={path} />
      </svg>
    );
  };
}

export const HomeIcon = createIcon("M4 11l8-7 8 7v9h-5v-6H9v6H4z");
export const ChatIcon = createIcon("M4 5h16v11H9l-5 4z");
export const OrderIcon = createIcon("M6 3h9l4 4v14H6zM9 12h7M9 16h7");
export const CustomersIcon = createIcon(
  "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M16.5 4a3.5 3.5 0 0 1 0 6.6M18.5 15.4c2.3.8 3.5 2.6 3.5 5.6",
);
export const BoxIcon = createIcon("M3 7.5L12 3l9 4.5v9L12 21l-9-4.5zM3 7.5l9 4.5 9-4.5M12 12v9");
export const PromotionIcon = createIcon(
  "M5 19L19 5M7.5 10a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM16.5 19a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
);
export const SettingsIcon = createIcon(
  "M3 7h9M18 7h3M3 17h3M12 17h9M15 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM9 14a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
);
export const MoreIcon = createIcon("M5 12h.1M12 12h.1M19 12h.1");
export const LogOutIcon = createIcon("M14 4H5v16h9M10 12h10M16 8l4 4-4 4");
export const CloseIcon = createIcon("M6 6l12 12M18 6L6 18");
export const PlusIcon = createIcon("M12 5v14M5 12h14");
export const SearchIcon = createIcon("M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l4.5 4.5");
export const EditIcon = createIcon(
  "M4 20l1-4.5L16.5 4a2 2 0 0 1 3 0l.5.5a2 2 0 0 1 0 3L8.5 19 4 20zM14.5 6l3.5 3.5",
);
export const EyeIcon = createIcon(
  "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
);
export const EyeOffIcon = createIcon(
  "M4 4l16 16M9.9 5.8a9 9 0 0 1 2.1-.3c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.9 3.6M6.5 7.3A16.5 16.5 0 0 0 2.5 12S6 18.5 12 18.5a9 9 0 0 0 4.7-1.3M9.9 9.9a3 3 0 0 0 4.2 4.2",
);
export const TrashIcon = createIcon("M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5");
export const SendIcon = createIcon("M12 19V5M5.5 11.5L12 5l6.5 6.5");
export const DownloadIcon = createIcon("M12 4v11M7 11l5 5 5-5M5 20h14");
export const ChevronDownIcon = createIcon("M6 9l6 6 6-6");
export const ChevronLeftIcon = createIcon("M15 5l-7 7 7 7");
export const CheckIcon = createIcon("M5 12.5l4.5 4.5L19 7.5");
export const DoubleCheckIcon = createIcon("M2 12.5l4 4L15 7.5M10.5 15l1.5 1.5L21 7.5");
export const ReviewIcon = createIcon("M4 20h4L19 9l-4-4L4 16v4z");
export const AnsweredIcon = createIcon("M4 5h16v11H9l-5 4zM8.5 10.5l2.5 2.5 4.5-4.5");
export const ClockIcon = createIcon("M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z");
export const LoaderIcon = createIcon("M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18");
export const TruckIcon = createIcon(
  "M2 6h12v10H2zM14 10h4l4 3v3h-8M6.5 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17.5 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
);
export const InfoIcon = createIcon("M12 11v6M12 7.5v.1M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z");
export const ErrorIcon = createIcon("M12 7v6M12 16.5v.1M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z");
export const WarningIcon = createIcon("M12 3 2 20h20L12 3zM12 10v4M12 17v.1");
export const QuestionIcon = createIcon(
  "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.6M12 16.5v.1",
);
export const StoreIcon = createIcon("M4 9l1.5-5h13L20 9M4 9h16M5 9v11h14V9M10 20v-6h4v6");
export const ChevronRightIcon = createIcon("M9 5l7 7-7 7");
export const ReplyArrowIcon = createIcon("M9 7L4 12l5 5M4 12h11a5 5 0 0 1 5 5v1");
export const ArrowUpRightIcon = createIcon("M7 17L17 7M9 7h8v8");
export const CalendarIcon = createIcon("M4 6h16v14H4zM4 10h16M8 3v4M16 3v4");
export const SortIcon = createIcon("M8 5v14M4.5 15.5L8 19l3.5-3.5M16 19V5M12.5 8.5L16 5l3.5 3.5");
export const FilterIcon = createIcon("M4 7h16M7 12h10M10 17h4");
export const TermIcon = createIcon("M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5");
export const AccountIcon = createIcon(
  "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.5-6 8-6s8 2 8 6",
);
export const PlayIcon = createIcon("M8 5.5v13l10.5-6.5z");
export const PauseIcon = createIcon("M8.5 6v12M15.5 6v12");
