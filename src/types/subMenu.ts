export interface SubMenuRequestDto {
  subMenuCode: string;
  subMenuName: string;
  isActive: boolean;
  companyId: string;
  parentSubMenuId: string;
  mainMenuId: string;
  branchId: string;
}

export interface SubMenuResponseDto {
  subMenuId: string;
  subMenuCode: string;
  subMenuName: string;
  isActive: boolean;
  parentSubMenuId: string;
  mainMenuId: string;
  branchId: string;
  companyId: string;
  createdUserCode: string;
  creationDate: string;
  updatedUserCode: string;
  updatedDate: string;
}






