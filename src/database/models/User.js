export default (sequelize, DataTypes) => {
    const User = sequelize.define(
        'User',
        {
            id: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true,
            },
            email: {
                type: DataTypes.TEXT,
                unique: true,
                allowNull: false,
            },
            password_hash: {
                type: DataTypes.TEXT,
                allowNull: false,
            },
            firstName: {
                type: DataTypes.TEXT,
                allowNull: false,
                field: 'first_name',
            },
            lastName: {
                type: DataTypes.TEXT,
                allowNull: false,
                field: 'last_name',
            },
        },
        {
            tableName: 'users',
            timestamps: false,
        },
    );

    User.associate = ({ UserRole, Group, GroupPlayer, Token }) => {
        User.belongsToMany(Group, {
            as: 'groups',
            through: GroupPlayer,
            foreignKey: 'playerId',
            otherKey: 'groupId',
        });
        User.hasMany(UserRole, {
            foreignKey: 'userId',
        });
        User.hasMany(Token, { foreignKey: 'userId' });
    };

    return User;
};
