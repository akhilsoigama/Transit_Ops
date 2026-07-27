import NavigationLink from './nevigation-link';
import SidebarSection from './sidebar-section';
import type { FilteredModule, FilteredSidebarLink } from '../../theme/sidebar';

interface ModuleSectionProps {
  module: FilteredModule;
  moduleIndex: number;
  isSidebarExpanded: boolean;
  expandedLink: string | null;
  expandedSubLink: string | null;
  toggleLink: (to: string) => void;
  toggleSubLink: (to: string) => void;
  handleLinkClick: () => void;
  currentPath: string;
}

const ModuleSection = ({
  module,
  moduleIndex,
  isSidebarExpanded,
  expandedLink,
  expandedSubLink,
  toggleLink,
  toggleSubLink,
  handleLinkClick,
  currentPath
}: ModuleSectionProps) => {
  return (
    <SidebarSection
      title={module.moduleName}
      isSidebarExpanded={isSidebarExpanded}
    >
      {module.links.map((link: FilteredSidebarLink, linkIndex: number) => (
        <NavigationLink
          key={link.label}
          link={link}
          moduleIndex={moduleIndex}
          linkIndex={linkIndex}
          isSidebarExpanded={isSidebarExpanded}
          expandedLink={expandedLink}
          expandedSubLink={expandedSubLink}
          toggleLink={toggleLink}
          toggleSubLink={toggleSubLink}
          handleLinkClick={handleLinkClick}
          currentPath={currentPath}
        />
      ))}
    </SidebarSection>
  );
};

export default ModuleSection;