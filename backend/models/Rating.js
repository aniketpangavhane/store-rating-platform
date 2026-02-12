const { DataTypes } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    const Rating = sequelize.define('Rating', {
        value: { // Renamed from 'rating' to 'value' to avoid confusion
            type: DataTypes.INTEGER,
            allowNull: false,
            validate: { min: 1, max: 5 }
        },
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        storeId: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
    });

    // The Logic: Calculate new average after a rating is added/updated
    const updateStoreAverage = async (storeId) => {
        const Store = sequelize.models.Store; // Access Store model
        
        // 1. Calculate the new average
        const result = await Rating.findAll({
            where: { storeId },
            attributes: [
                [sequelize.fn('AVG', sequelize.col('value')), 'avgRating']
            ],
            raw: true
        });

        const average = parseFloat(result[0].avgRating || 0).toFixed(1);

        // 2. Update the Store table
        await Store.update(
            { averageRating: average },
            { where: { id: storeId } }
        );
    };

    // Hooks
    Rating.afterCreate(rating => updateStoreAverage(rating.storeId));
    Rating.afterUpdate(rating => updateStoreAverage(rating.storeId));
    // Rating.afterDestroy(...) // If you allow deleting ratings

    return Rating;
};