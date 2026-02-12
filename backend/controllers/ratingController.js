const { Rating, Store, User } = require('../models');

exports.submitRating = async (req, res) => {
    try {
        const { storeId, value } = req.body;
        const userId = req.user.id; // From the auth middleware

        // 1. Check if the store exists
        const store = await Store.findByPk(storeId);
        if (!store) return res.status(404).json({ message: "Store not found." });

        // 2. Check if User already rated this store
        let existingRating = await Rating.findOne({
            where: { userId, storeId }
        });

        if (existingRating) {
            // UPDATE existing rating
            existingRating.value = value;
            await existingRating.save(); // Triggers the 'afterUpdate' hook
            return res.status(200).json({ message: "Rating updated!", rating: existingRating });
        } else {
            // CREATE new rating
            const newRating = await Rating.create({
                userId,
                storeId,
                value
            }); // Triggers the 'afterCreate' hook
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
                attributes: ['name', 'email'] // Only send necessary fields
            }],
            order: [['createdAt', 'DESC']]
        });
        res.status(200).json(ratings);
    } catch (error) {
        res.status(500).json({ message: "Error fetching ratings" });
    }
};