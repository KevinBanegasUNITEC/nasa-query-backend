export interface Planet {
    pl_name?: string;
    pl_facility?: string;
    pl_discmethod?: string;
    pl_hostname?: string;
    rowupdate?: string;
    [key: string]: string | undefined;
}
