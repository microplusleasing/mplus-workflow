export interface IResCheckoraclepermissionmenuid {
    status: number
    message: string
    data: IResCheckoraclepermissionmenuidData
}

export interface IResCheckoraclepermissionmenuidData {
    user_name: string
    menu_id: string
    au_open: string
    au_edit: string
    au_dele: string
    au_prn: string
    au_add: string
    br_code: string
    upd_user: string
    upd_datetime: string | Date | null
}
