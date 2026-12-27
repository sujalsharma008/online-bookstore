const Book = require('../models/Book');
const Order = require('../models/Order');

// POST /api/orders
const createOrder = async (req, res, next) => {
  try {
    const { bookId, quantity } = req.body;

    if (!bookId || quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: 'bookId and quantity are required.',
      });
    }

    const parsedQty = Number(quantity);

    const existingBook = await Book.findById(bookId);
    if (!existingBook) {
      return res.status(404).json({
        success: false,
        message: 'Book not found.',
      });
    }

    // Reduce the stock by the ordered quantity
    const updatedBook = await Book.findByIdAndUpdate(
      bookId,
      { $inc: { stock: -parsedQty } },
      { new: true }
    );

    const totalPrice = updatedBook.price * parsedQty;

    const order = await Order.create({
      user: req.user.userId,
      book: updatedBook._id,
      quantity: parsedQty,
      totalPrice,
      status: 'pending',
    });

    res.status(201).json({
      success: true,
      message: 'Order placed successfully.',
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/orders (Admin sees all; customer sees own)
const getOrders = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { user: req.user.userId };
    const orders = await Order.find(filter)
      .populate('user', 'name email role')
      .populate('book', 'title author price')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/orders/:id (Owner or Admin)
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email role')
      .populate('book', 'title author price');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    if (
      req.user.role !== 'admin' &&
      order.user._id.toString() !== req.user.userId
    ) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own orders.',
      });
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/orders/:id/status (Admin only)
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ['pending', 'shipped', 'delivered', 'cancelled'];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${allowedStatuses.join(', ')}`,
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    // Orders only move forward. Only a pending order can be cancelled (Limit Rule)
    const previousStatus = {
      shipped: 'pending',
      delivered: 'shipped',
      cancelled: 'pending',
    };

    // Check and change in one step, so two requests cannot both succeed
    const updatedOrder = await Order.findOneAndUpdate(
      { _id: order._id, status: previousStatus[status] || null },
      { status },
      { new: true }
    );

    if (!updatedOrder) {
      return res.status(400).json({
        success: false,
        message: `Cannot change order status from '${order.status}' to '${status}'.`,
      });
    }

    if (status === 'cancelled') {
      await Book.findByIdAndUpdate(updatedOrder.book, {
        $inc: { stock: updatedOrder.quantity },
      });
    }

    res.status(200).json({
      success: true,
      message: 'Order status updated successfully.',
      data: updatedOrder,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/orders/:id/cancel (Enforces Limit Rule: cancel only before shipping)
const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    if (
      req.user.role !== 'admin' &&
      order.user.toString() !== req.user.userId
    ) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only cancel your own orders.',
      });
    }

    // Limit Rule: cancel only if still pending, checked and changed in one step
    const cancelledOrder = await Order.findOneAndUpdate(
      { _id: order._id, status: 'pending' },
      { status: 'cancelled' },
      { new: true }
    );

    if (!cancelledOrder) {
      const current = await Order.findById(order._id);
      return res.status(400).json({
        success: false,
        message: `Order cannot be cancelled because its status is '${current.status}'. An order can be cancelled only before shipping.`,
      });
    }

    // Stock is restored only by the one request that cancelled the order
    await Book.findByIdAndUpdate(cancelledOrder.book, {
      $inc: { stock: cancelledOrder.quantity },
    });

    res.status(200).json({
      success: true,
      message: 'Order cancelled successfully and stock restored.',
      data: cancelledOrder,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
};
