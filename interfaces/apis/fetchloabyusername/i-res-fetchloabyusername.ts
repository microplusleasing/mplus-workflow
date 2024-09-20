export interface IResfetchloabyusername { 
  status: number
  message: string
  data: IResfetchloabyusernameData
}

export interface IResfetchloabyusernameData {
  create_date: string
  create_by: string
  uuid: string
  account_id: string
  user_id: string
  upd_date: string
  upd_by: string
}
