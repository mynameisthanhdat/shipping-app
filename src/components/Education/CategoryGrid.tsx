import React from 'react';
import { NavLink } from 'react-router-dom';
import { MAIN_NAV, NavItem, PATHS } from '../../routes/paths';

const categoryLinkClass = ({ isActive }: { isActive: boolean }) =>
  `flex min-h-24 items-center justify-center px-4 text-center text-base font-bold transition-colors md:text-lg ${
    isActive
      ? 'bg-brand text-ink'
      : 'bg-muted-surface text-ink hover:bg-brand hover:text-ink'
  }`;

type CategoryGridProps = {
  categories?: NavItem[];
};

const DEFAULT_EDUCATION_CATEGORIES = (
  MAIN_NAV.find((item) => item.to === PATHS.education)?.children ?? []
).filter((item) => item.to !== PATHS.tracking);

const CategoryGrid: React.FC<CategoryGridProps> = ({
  categories = DEFAULT_EDUCATION_CATEGORIES,
}) => {
  return (
    <div className="overflow-hidden rounded-lg bg-ink/10">
      <div className="grid grid-cols-1 gap-px sm:grid-cols-2 md:grid-cols-3">
        {categories.map((category) => (
          <NavLink key={category.to} to={category.to} className={categoryLinkClass}>
            {category.label}
          </NavLink>
        ))}
      </div>
    </div>
  );
};

export default CategoryGrid;
