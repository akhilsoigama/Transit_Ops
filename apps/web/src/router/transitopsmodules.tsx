export interface TransitOpsModuleLink {
  id: string;
  label: string;
  path: string;
  description: string;
}

export interface TransitOpsModuleGroup {
  id: string;
  title: string;
  description: string;
  links: TransitOpsModuleLink[];
}
