// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-5237457344c7.js');self.addEventListener('install',()=>self.skipWaiting());