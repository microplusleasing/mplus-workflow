interface DatabaseConfig {
    user: string;
    password: string;
    connectString: string;
}

const databaseConfig: DatabaseConfig = {
    user: process.env.DB_USER!,
    password: process.env.DB_PASSWORD!,
    connectString: process.env.CN_STR!,
};

export default databaseConfig;