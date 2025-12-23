export interface CheckPortfolioRequestDto {
  portfolioCode: string;
  portfolioName: string;
  isActive: boolean;
  companyId?: string; // Optional - will come from token
  branchId?: string;  // Optional - will come from token
  subMenuId?: string;
}

export interface CheckPortfolioResponseDto {
  checkPortfolioId: string;
  portfolioCode: string;
  portfolioName: string;
  isActive: boolean;
  companyId: string;
  companyName: string;
  branchId: string;
  branchName: string;
  subMenuId?: string;
  subMenuName?: string;
  createdUserCode: string;
  creationDate: string;
  updateUserCode: string;
  updateDate: string;
}





