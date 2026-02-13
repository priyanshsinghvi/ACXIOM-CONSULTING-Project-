export interface User {
    id: string;
    user_id: string;
    password: string;
    name: string;
    is_admin: boolean;
    is_active: boolean;
    created_at: string;
}

export interface Membership {
    id: string;
    membership_id: string;
    first_name: string;
    last_name: string;
    contact_number: string;
    contact_address: string;
    aadhar_card_no: string;
    start_date: string;
    end_date: string;
    status: string;
    amount_pending: number;
    created_at: string;
}

export interface Book {
    id: string;
    serial_number: string;
    name: string;
    author_name: string;
    category: string;
    status: string;
    cost: number;
    procurement_date: string;
    created_at: string;
}

export interface Movie {
    id: string;
    serial_number: string;
    name: string;
    director_name: string;
    category: string;
    status: string;
    cost: number;
    procurement_date: string;
    created_at: string;
}

export interface Issue {
    id: string;
    item_type: string;
    item_id: string;
    serial_number: string;
    item_name: string;
    author_director: string;
    membership_id: string;
    issue_date: string;
    return_date: string;
    actual_return_date: string | null;
    remarks: string | null;
    status: string;
    created_at: string;
}

export interface Fine {
    id: string;
    issue_id: string;
    book_name: string;
    author_director: string;
    serial_number: string;
    issue_date: string;
    return_date: string;
    actual_return_date: string;
    fine_calculated: number;
    fine_paid: boolean;
    remarks: string | null;
    created_at: string;
}

export interface IssueRequest {
    id: string;
    membership_id: string;
    item_name: string;
    requested_date: string;
    fulfilled_date: string | null;
    status: string;
    created_at: string;
}
