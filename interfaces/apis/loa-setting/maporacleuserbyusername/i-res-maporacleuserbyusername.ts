export interface IResmaporacleuserbyusername {
    insert_valid: boolean;
    message: string;
    data: {
        loa_id: string;
        full_name: string;
        first_name: string
        last_name: string;
        email: string;
    }
}