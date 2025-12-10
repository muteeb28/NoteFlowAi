import mongoose, { Schema, Document } from 'mongoose';

export interface IFolder extends Document {
    userId: mongoose.Types.ObjectId;
    name: string;
    parentId?: mongoose.Types.ObjectId;
    color: string;
    icon?: string;
    createdAt: Date;
    updatedAt: Date;
}

const FolderSchema: Schema = new Schema(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        name: {
            type: String,
            required: true,
            trim: true,
        },
        parentId: {
            type: Schema.Types.ObjectId,
            ref: 'Folder',
            default: null,
        },
        color: {
            type: String,
            default: '#8b5cf6', // Default purple
        },
        icon: {
            type: String,
            default: 'folder',
        },
    },
    {
        timestamps: true,
    }
);

export default mongoose.model<IFolder>('Folder', FolderSchema);
