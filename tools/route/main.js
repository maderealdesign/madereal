import {mount} from './mount.js';
import {make} from './street.js';
export const start=(...args)=>mount(make,...args);
