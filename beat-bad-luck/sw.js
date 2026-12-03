// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-f56ba9768de9.js');self.addEventListener('install',()=>self.skipWaiting());