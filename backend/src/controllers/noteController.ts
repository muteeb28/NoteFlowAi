import { Response } from 'express';
import mongoose from 'mongoose';
import Note from '../models/Note';
import { AuthRequest } from '../middleware/auth';

// Get all notes for user
export const getNotes = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { folderId, tagId, archived, search } = req.query;
        const userId = req.userId;

        const query: Record<string, unknown> = { userId: new mongoose.Types.ObjectId(userId) };

        if (folderId) {
            query.folderId = new mongoose.Types.ObjectId(folderId as string);
        }

        if (tagId) {
            query.tags = new mongoose.Types.ObjectId(tagId as string);
        }

        if (archived === 'true') {
            query.isArchived = true;
        } else {
            query.isArchived = false;
        }

        let notes;
        if (search) {
            notes = await Note.find({
                ...query,
                $text: { $search: search as string },
            })
                .populate('tags')
                .sort({ isPinned: -1, updatedAt: -1 });
        } else {
            notes = await Note.find(query)
                .populate('tags')
                .sort({ isPinned: -1, updatedAt: -1 });
        }

        res.json(notes);
    } catch (error) {
        console.error('Error getting notes:', error);
        res.status(500).json({ message: 'Error fetching notes' });
    }
};

// Get single note
export const getNote = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const userId = req.userId;

        const note = await Note.findOne({
            _id: id,
            userId: new mongoose.Types.ObjectId(userId),
        }).populate('tags');

        if (!note) {
            res.status(404).json({ message: 'Note not found' });
            return;
        }

        res.json(note);
    } catch (error) {
        console.error('Error getting note:', error);
        res.status(500).json({ message: 'Error fetching note' });
    }
};

// Create note
export const createNote = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { title, content, plainText, folderId, tags } = req.body;
        const userId = req.userId;

        const note = new Note({
            userId: new mongoose.Types.ObjectId(userId),
            title: title || 'Untitled',
            content: content || '',
            plainText: plainText || '',
            folderId: folderId ? new mongoose.Types.ObjectId(folderId) : null,
            tags: tags?.map((t: string) => new mongoose.Types.ObjectId(t)) || [],
        });

        await note.save();
        await note.populate('tags');

        res.status(201).json(note);
    } catch (error) {
        console.error('Error creating note:', error);
        res.status(500).json({ message: 'Error creating note' });
    }
};

// Update note
export const updateNote = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const { title, content, plainText, folderId, tags, isArchived, isPinned } = req.body;
        const userId = req.userId;

        const updateData: Record<string, unknown> = {};
        if (title !== undefined) updateData.title = title;
        if (content !== undefined) updateData.content = content;
        if (plainText !== undefined) updateData.plainText = plainText;
        if (folderId !== undefined) {
            updateData.folderId = folderId ? new mongoose.Types.ObjectId(folderId) : null;
        }
        if (tags !== undefined) {
            updateData.tags = tags.map((t: string) => new mongoose.Types.ObjectId(t));
        }
        if (isArchived !== undefined) updateData.isArchived = isArchived;
        if (isPinned !== undefined) updateData.isPinned = isPinned;

        const note = await Note.findOneAndUpdate(
            { _id: id, userId: new mongoose.Types.ObjectId(userId) },
            updateData,
            { new: true }
        ).populate('tags');

        if (!note) {
            res.status(404).json({ message: 'Note not found' });
            return;
        }

        res.json(note);
    } catch (error) {
        console.error('Error updating note:', error);
        res.status(500).json({ message: 'Error updating note' });
    }
};

// Delete note
export const deleteNote = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const userId = req.userId;

        const note = await Note.findOneAndDelete({
            _id: id,
            userId: new mongoose.Types.ObjectId(userId),
        });

        if (!note) {
            res.status(404).json({ message: 'Note not found' });
            return;
        }

        res.json({ message: 'Note deleted successfully' });
    } catch (error) {
        console.error('Error deleting note:', error);
        res.status(500).json({ message: 'Error deleting note' });
    }
};
