import mongoose, { Schema, Document } from 'mongoose';

export interface INote extends Document {
    userId: mongoose.Types.ObjectId;
    title: string;
    content: string;
    plainText: string;
    folderId?: mongoose.Types.ObjectId;
    tags: mongoose.Types.ObjectId[];
    isArchived: boolean;
    isPinned: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const NoteSchema: Schema = new Schema(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        title: {
            type: String,
            default: 'Untitled',
            trim: true,
        },
        content: {
            type: String,
            default: '',
        },
        plainText: {
            type: String,
            default: '',
        },
        folderId: {
            type: Schema.Types.ObjectId,
            ref: 'Folder',
            default: null,
        },
        tags: [{
            type: Schema.Types.ObjectId,
            ref: 'Tag',
        }],
        isArchived: {
            type: Boolean,
            default: false,
        },
        isPinned: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

// Text index for search
NoteSchema.index({ title: 'text', plainText: 'text' });

export default mongoose.model<INote>('Note', NoteSchema);
