import mongoose, { Schema, Document } from 'mongoose';

export interface ITag extends Document {
    userId: mongoose.Types.ObjectId;
    name: string;
    color: string;
    createdAt: Date;
    updatedAt: Date;
}

const TagSchema: Schema = new Schema(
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
        color: {
            type: String,
            default: '#06b6d4', // Default cyan
        },
    },
    {
        timestamps: true,
    }
);

// Compound index for unique tag names per user
TagSchema.index({ userId: 1, name: 1 }, { unique: true });

export default mongoose.model<ITag>('Tag', TagSchema);
