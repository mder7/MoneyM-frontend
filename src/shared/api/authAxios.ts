import axios from 'axios'
import { backendConfig } from './backendConfig'

export const authAxios = axios.create(backendConfig)
