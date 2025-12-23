export interface MainMenuRequestDto {
  menuCode: string;
  menuName: string;
  isActive: boolean;
  branchId: string;
  companyId: string;
}

export interface MainMenuResponseDto {
  menuId: string;
  menuCode: string;
  menuName: string;
  isActive: boolean;
  branchId: string;
  companyId: string;
  createdUserId: string;
  creationDate: string;
  updatedUserId: string;
  updateDate: string;
  subMenus?: import('./subMenu').SubMenuResponseDto[]; // Optional sub-menus array
}






