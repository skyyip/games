// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-668307d28497.js');self.addEventListener('install',()=>self.skipWaiting());