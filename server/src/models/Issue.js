import mongoose from 'mongoose';

export const ISSUE_TYPES = ['bug', 'feature', 'task', 'improvement'];
export const ISSUE_STATUSES = ['open', 'in_progress', 'in_review', 'resolved', 'closed'];
export const ISSUE_PRIORITIES = ['low', 'medium', 'high', 'critical'];

const activitySchema = new mongoose.Schema(
  {
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      required: true,
      trim: true,
    },
    field: {
      type: String,
      default: null,
    },
    fromValue: {
      type: String,
      default: null,
    },
    toValue: {
      type: String,
      default: null,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const issueSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Project is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
      default: '',
    },
    reproSteps: {
      type: String,
      trim: true,
      maxlength: [3000, 'Reproduction steps cannot exceed 3000 characters'],
      default: '',
    },
    type: {
      type: String,
      enum: ISSUE_TYPES,
      default: 'bug',
      index: true,
    },
    status: {
      type: String,
      enum: ISSUE_STATUSES,
      default: 'open',
      index: true,
    },
    priority: {
      type: String,
      enum: ISSUE_PRIORITIES,
      default: 'medium',
      index: true,
    },
    priorityRank: {
      type: Number,
      default: 2,
      index: true,
    },
    labels: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 10,
        message: 'An issue can have at most 10 labels',
      },
    },
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assignee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    activity: {
      type: [activitySchema],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

const PRIORITY_RANK = { low: 1, medium: 2, high: 3, critical: 4 };

issueSchema.pre('save', function syncPriorityAndResolved(next) {
  this.priorityRank = PRIORITY_RANK[this.priority] ?? 2;
  if (this.isModified('status')) {
    if (this.status === 'resolved' || this.status === 'closed') {
      if (!this.resolvedAt) this.resolvedAt = new Date();
    } else {
      this.resolvedAt = null;
    }
  }
  next();
});

issueSchema.index({ title: 'text', description: 'text', key: 'text' });

export const Issue = mongoose.model('Issue', issueSchema);

