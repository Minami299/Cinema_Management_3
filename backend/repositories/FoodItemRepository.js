const FoodItem = require('../models/FoodItem');
const FoodOrder = require('../models/FoodOrder');
const FoodOrderDetail = require('../models/FoodOrderDetail');
const Booking = require('../models/Booking');

class FoodItemRepository {
    async findAll(whereClause = {}) {
        return await FoodItem.findAll({ where: whereClause });
    }

    async findAllAvailable() {
        return await FoodItem.findAll({ where: { status: 'AVAILABLE' } });
    }

    async findById(id) {
        return await FoodItem.findByPk(id);
    }

    async create(foodData) {
        return await FoodItem.create(foodData);
    }

    async update(id, foodData) {
        const item = await FoodItem.findByPk(id);
        if (!item) return null;
        return await item.update(foodData);
    }

    async createFoodOrder(bookingInput, foodItems, transaction) {
        if (!foodItems || !Array.isArray(foodItems) || foodItems.length === 0) return null;

        let bookingObj = null;
        let bId = null;
        if (bookingInput && typeof bookingInput === 'object') {
            bookingObj = bookingInput;
            bId = bookingInput.booking_id || bookingInput.id;
        } else {
            bId = bookingInput;
            bookingObj = await Booking.findByPk(bId, { transaction });
        }

        let total_amount = 0;

        const orderDetailsToCreate = [];
        for (const item of foodItems) {
            const foodId = item.food_id || item.foodId;
            const quantity = parseInt(item.quantity);
            if (quantity <= 0) continue;

            const dbFood = await FoodItem.findByPk(foodId, { transaction });
            if (!dbFood) continue;

            const unit_price = parseFloat(dbFood.price);
            total_amount += unit_price * quantity;

            orderDetailsToCreate.push({
                food_id: dbFood.food_id,
                quantity,
                unit_price
            });
        }

        if (orderDetailsToCreate.length === 0) return null;

        const foodOrder = await FoodOrder.create({
            user_id: bookingObj ? bookingObj.user_id : null,
            booking_id: bId,
            total_amount,
            status: 'PENDING'
        }, { transaction });

        for (const detail of orderDetailsToCreate) {
            await FoodOrderDetail.create({
                booking_id: bId,
                order_id: foodOrder.order_id,
                food_id: detail.food_id,
                quantity: detail.quantity,
                unit_price: detail.unit_price
            }, { transaction });
        }

        return foodOrder;
    }
}

module.exports = new FoodItemRepository();
