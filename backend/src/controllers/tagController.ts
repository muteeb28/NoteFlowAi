import { Response } from 'express';
import mongoose from 'mongoose';
import Tag from '../models/Tag';
import { AuthRequest } from '../middleware/auth';

// Get all tags for user
export const getTags = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.userId;

        const tags = await Tag.find({
            userId: new mongoose.Types.ObjectId(userId),
        }).sort({ name: 1 });

        res.json(tags);
    } catch (error) {
        console.error('Error getting tags:', error);
        res.status(500).json({ message: 'Error fetching tags' });
    }
};

// Get single tag
export const getTag = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const userId = req.userId;

        const tag = await Tag.findOne({
            _id: id,
            userId: new mongoose.Types.ObjectId(userId),
        });

        if (!tag) {
            res.status(404).json({ message: 'Tag not found' });
            return;
        }

        res.json(tag);
    } catch (error) {
        console.error('Error getting tag:', error);
        res.status(500).json({ message: 'Error fetching tag' });
    }
};

// Create tag
export const createTag = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { name, color } = req.body;
        const userId = req.userId;

        // Check if tag with same name exists
        const existingTag = await Tag.findOne({
            userId: new mongoose.Types.ObjectId(userId),
            name: name.toLowerCase(),
        });

        if (existingTag) {
            res.status(400).json({ message: 'Tag with this name already exists' });
            return;
        }

        const tag = new Tag({
            userId: new mongoose.Types.ObjectId(userId),
            name: name.toLowerCase(),
            color: color || '#06b6d4',
        });

        await tag.save();
        res.status(201).json(tag);
    } catch (error) {
        console.error('Error creating tag:', error);
        res.status(500).json({ message: 'Error creating tag' });
    }
};

// Update tag
export const updateTag = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const { name, color } = req.body;
        const userId = req.userId;

        const updateData: Record<string, unknown> = {};
        if (name !== undefined) updateData.name = name.toLowerCase();
        if (color !== undefined) updateData.color = color;

        const tag = await Tag.findOneAndUpdate(
            { _id: id, userId: new mongoose.Types.ObjectId(userId) },
            updateData,
            { new: true }
        );

        if (!tag) {
            res.status(404).json({ message: 'Tag not found' });
            return;
        }

        res.json(tag);
    } catch (error) {
        console.error('Error updating tag:', error);
        res.status(500).json({ message: 'Error updating tag' });
    }
};

// Delete tag
export const deleteTag = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const userId = req.userId;

        const tag = await Tag.findOneAndDelete({
            _id: id,
            userId: new mongoose.Types.ObjectId(userId),
        });

        if (!tag) {
            res.status(404).json({ message: 'Tag not found' });
            return;
        }

        res.json({ message: 'Tag deleted successfully' });
    } catch (error) {
        console.error('Error deleting tag:', error);
        res.status(500).json({ message: 'Error deleting tag' });
    }
};
