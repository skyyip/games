// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-20e22fef038f.js');self.addEventListener('install',()=>self.skipWaiting());