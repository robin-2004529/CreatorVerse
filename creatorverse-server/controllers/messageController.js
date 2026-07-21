import Message from "../models/Message.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";


// SEND MESSAGE
export const sendMessage = async (req, res) => {

  try {

    const { receiver, text } = req.body;

    if (!receiver) {
      return res.status(400).json({ message: "Receiver is required" });
    }

    const receiverExists = await User.findById(receiver);
    if (!receiverExists) {
      return res.status(404).json({ message: "Receiver not found" });
    }

    if (!text || !text.trim()) {
      return res.status(400).json({ message: "Message text is required" });
    }

    const message = await Message.create({
      sender: req.user.id,
      receiver,
      text,
    });

    // CREATE MESSAGE NOTIFICATION
    const sender = await User.findById(req.user.id).select("name avatar");

    const notification = await Notification.create({
      sender: req.user.id,
      receiver,
      type: "message",
      message: `${sender.name} sent you a message`,
    });

    const io = req.app.get("io");
    if (io) {
      const populated = await Notification.findById(notification._id)
        .populate("sender", "name avatar");
      io.to(receiver).emit("newNotification", populated);
    }

    res.json(message);


  } catch(error){

    console.log(error);

    res.status(500).json({
      message:"Message sending failed"
    });

  }

};


// GET CONVERSATIONS (users you've chatted with)
export const getConversations = async (req, res) => {
  try {
    const myId = req.user.id;

    // Find all messages where I am sender or receiver
    const messages = await Message.find({
      $or: [{ sender: myId }, { receiver: myId }],
    }).sort({ createdAt: -1 });

    // Get unique user IDs from those messages
    const userIds = new Set();
    messages.forEach((msg) => {
      if (msg.sender.toString() !== myId) userIds.add(msg.sender.toString());
      if (msg.receiver.toString() !== myId) userIds.add(msg.receiver.toString());
    });

    // Fetch user details
    const users = await User.find({ _id: { $in: [...userIds] } }).select(
      "-password"
    );

    res.json(users);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Cannot get conversations" });
  }
};



// GET CHAT HISTORY
export const getMessages = async (req,res)=>{

  try{

    const { userId } = req.params;


    const messages = await Message.find({
      $or:[
        {
          sender:req.user.id,
          receiver:userId
        },
        {
          sender:userId,
          receiver:req.user.id
        }
      ]
    })
    .sort({
      createdAt:1
    });


    res.json(messages);


  }catch(error){

    console.log(error);

    res.status(500).json({
      message:"Cannot get messages"
    });

  }

};
