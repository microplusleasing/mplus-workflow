interface DatabaseConfig {
    user: string;
    password: string;
    connectString: string;
}

const loa_databaseConfig: DatabaseConfig = {
    user: process.env.MPLUS_TIMEA_USER!,
    password: process.env.MPLUS_TIMEA_PASSWORD!,
    connectString: process.env.CN_STR!,
};

export default loa_databaseConfig;