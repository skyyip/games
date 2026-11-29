// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2fb97927aee6.js');self.addEventListener('install',()=>self.skipWaiting());