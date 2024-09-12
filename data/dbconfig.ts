interface DatabaseConfig {
    user: string;
    password: string;
    connectionString: string;
}

const databaseConfig: DatabaseConfig = {
    user: process.env.DB_USER!,
    password: process.env.DB_PASSWORD!,
    connectionString: process.env.CN_STR!,
};

export default databaseConfig;