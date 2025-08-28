import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import apiService from '../services/api';
import { theme } from '../theme';


export default function CreateEvent() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>('');
  const [locationName, setLocationName] = useState('');
  const [locationAddress, setLocationAddress] = useState('');
  const [locationCity, setLocationCity] = useState('');
  const [dateTime, setDateTime] = useState<any>(''); // ISO string
  const [maxParticipants, setMaxParticipants] = useState('10');
  const [duration, setDuration] = useState('120');
  const [groupSize, setGroupSize] = useState<'1:1' | 'small_group' | 'large_group'>('small_group');
  const [ageMin, setAgeMin] = useState('18');
  const [ageMax, setAgeMax] = useState('100');
  const [submitting, setSubmitting] = useState(false);
  const [showPicker, setShowPicker] = useState(false);

  const onChange = (_: any, selectedDate?: Date) => {
    setShowPicker(false);
    if (selectedDate) {
      const newDate = new Date(selectedDate);
      newDate.setSeconds(0);
      newDate.setMilliseconds(0);
      setDateTime(newDate);
    }
  };
  

  const openPicker = () => {
    setShowPicker(true);
  };


  const validate = () => {
    if (!title.trim() || title.trim().length < 5) return 'Title must be at least 5 characters';
    if (!description.trim() || description.trim().length < 10) return 'Description must be at least 10 characters';
    if (!category.trim()) return 'Category is required';
    if (!locationName.trim() || !locationAddress.trim() || !locationCity.trim()) return 'Please fill location fields';
    if (!dateTime || isNaN(Date.parse(dateTime))) return 'Please enter a valid ISO date-time (e.g., 2025-12-01T18:00:00Z)';
    const maxP = parseInt(maxParticipants);
    if (isNaN(maxP) || maxP < 2 || maxP > 1000000) return 'Max participants must be 2-50';
    const dur = parseInt(duration);
    if (isNaN(dur) || dur < 30 || dur > 480) return 'Duration must be 30-480 minutes';
    const minA = parseInt(ageMin), maxA = parseInt(ageMax);
    if (isNaN(minA) || isNaN(maxA) || minA < 0 || maxA > 100 || minA > maxA) return 'Age range must be 18-100 and min ≤ max';
    return null;
  };

  const handleCreate = async () => {
    const err = validate();
    if (err) {
      Alert.alert('Invalid input', err);
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        title: title.trim(),
        description: description.trim(),
        category: category.trim(),
        location: {
          name: locationName.trim(),
          address: locationAddress.trim(),
          city: locationCity.trim(),
        },
        dateTime,
        maxParticipants: parseInt(maxParticipants),
        duration: parseInt(duration),
        groupSize,
        ageRange: { min: parseInt(ageMin), max: parseInt(ageMax) },
        tags: [],
        isPrivate: false,
        requiresApproval: false,
      };

      const res = await apiService.createEvent(payload);
      if (res.success) {
        Alert.alert('Success', 'Event created', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      } else {
        throw new Error(res.message || 'Failed to create event');
      }
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Failed to create event');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.header}>Create Event</Text>

      <Text style={styles.label}>Title</Text>
      <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="Coffee & Tech Meetup" />

      <Text style={styles.label}>Description</Text>
      <TextInput style={[styles.input, styles.textarea]} value={description} onChangeText={setDescription} placeholder="Describe your event" multiline numberOfLines={4} />

      <Text style={styles.label}>Category</Text>
      <TextInput style={styles.input} value={category} onChangeText={setCategory} placeholder="Technology" />

      <Text style={styles.label}>Location Name</Text>
      <TextInput style={styles.input} value={locationName} onChangeText={setLocationName} placeholder="Blue Bottle Coffee" />

      <Text style={styles.label}>Address</Text>
      <TextInput style={styles.input} value={locationAddress} onChangeText={setLocationAddress} placeholder="66 Mint St, San Francisco, CA" />

      <Text style={styles.label}>City</Text>
      <TextInput style={styles.input} value={locationCity} onChangeText={setLocationCity} placeholder="San Francisco" />

      <Text style={styles.label}>Date & Time (ISO)</Text>
      {/* <TextInput style={styles.input} value={dateTime} onChangeText={setDateTime} placeholder="2025-12-01T18:00:00Z" /> */}
      <TouchableOpacity
        style={styles.input}
        onPress={() => openPicker()}
      >
        <Text style={{ color: dateTime ? theme.colors.textPrimary : theme.colors.textMuted }}>
          {dateTime ? dateTime.toLocaleString() : "Pick a date & time"}
        </Text>
      </TouchableOpacity>
      {showPicker && (
        <DateTimePicker
          value={dateTime || new Date()}
          mode="datetime"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onChange}
        />
      )}
{/* 
      {showPicker && (
        <DateTimePicker
          value={dateTime || new Date()}
          mode={mode}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onChange}
        />
      )} */}

      {/* Trigger time picker separately */}
      {/* <TouchableOpacity
        style={[styles.btn, styles.btnSecondary]}
        onPress={() => openPicker('time')}
      >
        <Text style={styles.btnSecondaryText}>Set Time</Text>
      </TouchableOpacity> */}
      <View style={styles.row}>
        <View style={[styles.colHalf]}>
          <Text style={styles.label}>Max Participants</Text>
          <TextInput style={styles.input} value={maxParticipants} onChangeText={setMaxParticipants} keyboardType="numeric" />
        </View>
        <View style={[styles.colHalf]}>
          <Text style={styles.label}>Duration (minutes)</Text>
          <TextInput style={styles.input} value={duration} onChangeText={setDuration} keyboardType="numeric" />
        </View>
      </View>

      <Text style={styles.label}>Group Size</Text>
      <TextInput style={styles.input} value={groupSize} onChangeText={(v) => setGroupSize((v as any) || 'small_group')} placeholder="small_group | 1:1 | large_group" />

      <View style={styles.row}>
        <View style={[styles.colHalf]}>
          <Text style={styles.label}>Min Age</Text>
          <TextInput style={styles.input} value={ageMin} onChangeText={setAgeMin} keyboardType="numeric" />
        </View>
        <View style={[styles.colHalf]}>
          <Text style={styles.label}>Max Age</Text>
          <TextInput style={styles.input} value={ageMax} onChangeText={setAgeMax} keyboardType="numeric" />
        </View>
      </View>

      <TouchableOpacity style={[styles.btn, submitting ? styles.btnDisabled : styles.btnPrimary]} onPress={handleCreate} disabled={submitting}>
        <Text style={[styles.btnText, styles.btnTextPrimary]}>{submitting ? 'Creating...' : 'Create Event'}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.btnSecondary} onPress={() => router.back()}>
        <Text style={styles.btnSecondaryText}>Cancel</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { 
    flex: 1, 
    backgroundColor: theme.colors.background 
  },
  content: { 
    padding: theme.spacing.md 
  },
  header: { 
    fontSize: 24, 
    fontWeight: 'bold', 
    color: theme.colors.textPrimary, 
    marginBottom: theme.spacing.md 
  },
  label: { 
    fontSize: 14, 
    fontWeight: '600', 
    color: theme.colors.textMuted, 
    marginBottom: 6, 
    marginTop: 12 
  },
  input: { 
    backgroundColor: theme.colors.card, 
    borderWidth: 1, 
    borderColor: theme.colors.cardBorder, 
    borderRadius: theme.borderRadius.md, 
    paddingHorizontal: 12, 
    paddingVertical: 10,
    color: theme.colors.textPrimary
  },
  textarea: { 
    minHeight: 100, 
    textAlignVertical: 'top' 
  },
  row: { 
    flexDirection: 'row', 
    columnGap: 12 
  },
  colHalf: { 
    flex: 1 
  },
  btn: { 
    marginTop: 20, 
    paddingVertical: 14, 
    borderRadius: theme.borderRadius.md, 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  btnPrimary: { 
    backgroundColor: theme.colors.primary 
  },
  btnDisabled: { 
    backgroundColor: theme.colors.cardBorder 
  },
  btnText: { 
    fontWeight: '600' 
  },
  btnTextPrimary: { 
    color: theme.colors.white 
  },
  btnSecondary: { 
    marginTop: 12, 
    paddingVertical: 12, 
    borderRadius: theme.borderRadius.md, 
    backgroundColor: theme.colors.backgroundSecondary, 
    alignItems: 'center' 
  },
  btnSecondaryText: { 
    color: theme.colors.textMuted, 
    fontWeight: '600' 
  },
}); 