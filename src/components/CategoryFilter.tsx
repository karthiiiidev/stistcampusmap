import React from 'react';
import {
  Compass,
  Building as BuildingIcon,
  GraduationCap,
  Briefcase,
  Utensils,
  Trophy,
  Car,
  AlertCircle,
} from 'lucide-react';

export type CategoryFilterType =
  | 'all'
  | 'buildings'
  | 'departments'
  | 'admin'
  | 'amenities'
  | 'sports'
  | 'parking'
  | 'awaiting';

interface CategoryFilterProps {
  activeCategory: CategoryFilterType;
  onSelectCategory: (cat: CategoryFilterType) => void;
}

const CATEGORIES: Array<{
  id: CategoryFilterType;
  label: string;
  icon: React.ReactNode;
}> = [
  { id: 'all', label: 'All Places', icon: <Compass size={14} /> },
  { id: 'buildings', label: 'Buildings', icon: <BuildingIcon size={14} /> },
  { id: 'departments', label: 'Depts & Labs', icon: <GraduationCap size={14} /> },
  { id: 'admin', label: 'Administration', icon: <Briefcase size={14} /> },
  { id: 'amenities', label: 'Amenities', icon: <Utensils size={14} /> },
  { id: 'sports', label: 'Sports', icon: <Trophy size={14} /> },
  { id: 'parking', label: 'Parking', icon: <Car size={14} /> },
  { id: 'awaiting', label: 'Awaiting Survey', icon: <AlertCircle size={14} /> },
];

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  activeCategory,
  onSelectCategory,
}) => {
  return (
    <div className="category-chips-bar" role="tablist" aria-label="Filter campus locations by category">
      {CATEGORIES.map((cat) => {
        const isActive = activeCategory === cat.id;
        return (
          <button
            type="button"
            key={cat.id}
            role="tab"
            aria-selected={isActive}
            className={`category-chip ${isActive ? 'active' : ''}`}
            onClick={() => onSelectCategory(cat.id)}
            id={`filter-chip-${cat.id}`}
          >
            {cat.icon}
            <span>{cat.label}</span>
          </button>
        );
      })}
    </div>
  );
};
