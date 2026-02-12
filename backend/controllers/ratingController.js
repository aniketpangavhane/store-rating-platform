const { Rating, Store, User } = require('../models');

exports.submitRating = async (req, res) => {
    try {
        const { storeId, value } = req.body;
        const userId = req.user.id; 

        
        const store = await Store.findByPk(storeId);
        if (!store) return res.status(404).json({ message: "Store not found." });

       
        let existingRating = await Rating.findOne({
            where: { userId, storeId }
        });

        if (existingRating) {
           
            existingRating.value = value;
            await existingRating.save(); 
            return res.status(200).json({ message: "Rating updated!", rating: existingRating });
        } else {
           
            const newRating = await Rating.create({
                userId,
                storeId,
                value
            }); 
            return res.status(201).json({ message: "Rating submitted!", rating: newRating });
        }

    } catch (error) {
        res.status(500).json({ message: "Error submitting rating", error: error.message });
    }
};

exports.getStoreRatings = async (req, res) => {
    try {
        const { storeId } = req.params;
        const ratings = await Rating.findAll({
            where: { storeId },
            include: [{
                model: User, 
                attributes: ['name', 'email'] 
            }],
            order: [['createdAt', 'DESC']]
        });
        res.status(200).json(ratings);
    } catch (error) {
        res.status(500).json({ message: "Error fetching ratings" });
    }
};