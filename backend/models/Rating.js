const { DataTypes } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    const Rating = sequelize.define('Rating', {
        value: { 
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

    
    const updateStoreAverage = async (storeId) => {
        const Store = sequelize.models.Store;
       
        const result = await Rating.findAll({
            where: { storeId },
            attributes: [
                [sequelize.fn('AVG', sequelize.col('value')), 'avgRating']
            ],
            raw: true
        });

        const average = parseFloat(result[0].avgRating || 0).toFixed(1);

    
        await Store.update(
            { averageRating: average },
            { where: { id: storeId } }
        );
    };

   
    Rating.afterCreate(rating => updateStoreAverage(rating.storeId));
    Rating.afterUpdate(rating => updateStoreAverage(rating.storeId));
   

    return Rating;
};