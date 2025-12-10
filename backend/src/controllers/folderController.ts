import { Response } from 'express';
import mongoose from 'mongoose';
import Folder from '../models/Folder';
import { AuthRequest } from '../middleware/auth';

// Get all folders for user
export const getFolders = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.userId;

        const folders = await Folder.find({
            userId: new mongoose.Types.ObjectId(userId),
        }).sort({ name: 1 });

        res.json(folders);
    } catch (error) {
        console.error('Error getting folders:', error);
        res.status(500).json({ message: 'Error fetching folders' });
    }
};

// Get single folder
export const getFolder = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const userId = req.userId;

        const folder = await Folder.findOne({
            _id: id,
            userId: new mongoose.Types.ObjectId(userId),
        });

        if (!folder) {
            res.status(404).json({ message: 'Folder not found' });
            return;
        }

        res.json(folder);
    } catch (error) {
        console.error('Error getting folder:', error);
        res.status(500).json({ message: 'Error fetching folder' });
    }
};

// Create folder
export const createFolder = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { name, parentId, color, icon } = req.body;
        const userId = req.userId;

        const folder = new Folder({
            userId: new mongoose.Types.ObjectId(userId),
            name,
            parentId: parentId ? new mongoose.Types.ObjectId(parentId) : null,
            color: color || '#8b5cf6',
            icon: icon || 'folder',
        });

        await folder.save();
        res.status(201).json(folder);
    } catch (error) {
        console.error('Error creating folder:', error);
        res.status(500).json({ message: 'Error creating folder' });
    }
};

// Update folder
export const updateFolder = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const { name, parentId, color, icon } = req.body;
        const userId = req.userId;

        const updateData: Record<string, unknown> = {};
        if (name !== undefined) updateData.name = name;
        if (parentId !== undefined) {
            updateData.parentId = parentId ? new mongoose.Types.ObjectId(parentId) : null;
        }
        if (color !== undefined) updateData.color = color;
        if (icon !== undefined) updateData.icon = icon;

        const folder = await Folder.findOneAndUpdate(
            { _id: id, userId: new mongoose.Types.ObjectId(userId) },
            updateData,
            { new: true }
        );

        if (!folder) {
            res.status(404).json({ message: 'Folder not found' });
            return;
        }

        res.json(folder);
    } catch (error) {
        console.error('Error updating folder:', error);
        res.status(500).json({ message: 'Error updating folder' });
    }
};

// Delete folder
export const deleteFolder = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const userId = req.userId;

        const folder = await Folder.findOneAndDelete({
            _id: id,
            userId: new mongoose.Types.ObjectId(userId),
        });

        if (!folder) {
            res.status(404).json({ message: 'Folder not found' });
            return;
        }

        res.json({ message: 'Folder deleted successfully' });
    } catch (error) {
        console.error('Error deleting folder:', error);
        res.status(500).json({ message: 'Error deleting folder' });
    }
};
