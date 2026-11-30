export default (sequelize, DataTypes) => {
    const Token = sequelize.define(
        'Token',
        {
            id: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true,
            },
            userId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                field: 'user_id',
            },
            refreshToken: {
                type: DataTypes.STRING,
                allowNull: false,
                field: 'refresh_token',
            },
        },
        {
            tableName: 'tokens',
            timestamps: false,
        },
    );

    Token.associate = ({ User }) => {
        Token.belongsTo(User, {
            foreignKey: 'userId',
        });
    };

    return Token;
};
