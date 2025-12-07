import { useState, useEffect } from 'react';
import { SavedItem, Plan, MakeBlueprint } from '../types';

export function useLocalStorage() {
  const [items, setItems] = useState<SavedItem[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('make_automation_library');
    if (stored) {
      try {
        setItems(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse library", e);
      }
    }
  }, []);

  const saveItem = (type: 'PLAN' | 'BLUEPRINT', data: Plan | MakeBlueprint) => {
    let title = 'Untitled';
    
    if (type === 'PLAN') {
       const plan = data as Plan;
       // Prefer the first automation name, then original description snippet, then fallback
       if (plan.automations && plan.automations.length > 0 && plan.automations[0].name) {
         title = plan.automations[0].name;
       } else if (plan.original_description) {
         title = plan.original_description.slice(0, 30) + '...';
       } else {
         title = 'Automation Plan';
       }
    } else {
       const bp = data as MakeBlueprint;
       title = bp.name || 'Untitled Scenario';
    }

    const newItem: SavedItem = {
      id: crypto.randomUUID(),
      type,
      title: title,
      date: Date.now(),
      data: { ...data, id: crypto.randomUUID(), timestamp: Date.now() }
    };

    const updated = [newItem, ...items];
    setItems(updated);
    localStorage.setItem('make_automation_library', JSON.stringify(updated));
    return newItem;
  };

  const deleteItem = (id: string) => {
    const updated = items.filter(item => item.id !== id);
    setItems(updated);
    localStorage.setItem('make_automation_library', JSON.stringify(updated));
  };

  return { items, saveItem, deleteItem };
}