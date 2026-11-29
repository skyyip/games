// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-224ac31ffdc5.js');self.addEventListener('install',()=>self.skipWaiting());