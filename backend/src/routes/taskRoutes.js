import { Router } from 'express';
import { createTask, deleteTask, listTasks, updateTask } from '../controllers/taskController.js';
import { authenticate } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import { createTaskValidator, taskIdValidator, updateTaskValidator } from '../validators/taskValidator.js';

const router = Router();
router.use(authenticate);

router.get('/', listTasks);
router.post('/', createTaskValidator, handleValidation, createTask);
router.patch('/:id', updateTaskValidator, handleValidation, updateTask);
router.delete('/:id', taskIdValidator, handleValidation, deleteTask);

export default router;
